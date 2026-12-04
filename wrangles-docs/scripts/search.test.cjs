const test = require('node:test');
const assert = require('node:assert/strict');
const {mkdtemp, mkdir, writeFile, rename, rm, readFile} = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const plugin = require('../plugins/search-index-version.cjs');
const {algoliaAiConfig} = require('../config/algolia-ai.cjs');

test('missing AI configuration leaves keyword search available without an AI backend', () => {
  for (const value of [undefined, '', '  ']) {
    assert.deepEqual(algoliaAiConfig(value), {});
  }
});

test('a published agent ID uses the agent indices without a completion request override', () => {
  const config = algoliaAiConfig('  published-agent_123  ');
  assert.equal(config.askAi.agentId, 'published-agent_123');
  assert.equal('indices' in config.askAi, false, 'use the indices selected on the published agent');
  assert.deepEqual(config.askAi.memory, {enabled: false});
  assert.equal(config.translations.button.buttonText, 'Search or ask AI');
  assert.match(config.translations.modal.askAiScreen.errorTitleText, /owner.*approve/);
  assert.equal('apiKey' in config.askAi, false, 'AI reuses the existing public search key');
});

test('invalid or accidentally pasted configuration fails before publishing', () => {
  for (const value of ['agent id', 'https://example.com/agent', 'agent\nother', 'a'.repeat(129)]) {
    assert.throws(() => algoliaAiConfig(value), /published Agent Studio agent ID/);
  }
});

test('deployed search version changes for page edits, moves and deletions', async (t) => {
  const outDir = await mkdtemp(path.join(os.tmpdir(), 'search-version-'));
  t.after(() => rm(outDir, {recursive: true, force: true}));
  await mkdir(path.join(outDir, 'py'));
  await writeFile(path.join(outDir, 'index.html'), '<h1>Docs</h1>');
  await writeFile(path.join(outDir, 'py', 'index.html'), '<h1>Wrangles</h1>');
  const first = await plugin.contentVersion(outDir);
  await plugin().postBuild({outDir});
  assert.equal(JSON.parse(await readFile(path.join(outDir, 'algolia-index.json'))).version, first);
  assert.equal(await plugin.contentVersion(outDir), first, 'manifest must not hash itself');
  await writeFile(path.join(outDir, 'py', 'index.html'), '<h1>New wrangle</h1>');
  const edited = await plugin.contentVersion(outDir);
  assert.notEqual(edited, first);
  await rename(path.join(outDir, 'py', 'index.html'), path.join(outDir, 'py', 'new.html'));
  const moved = await plugin.contentVersion(outDir);
  assert.notEqual(moved, edited);
  await rm(path.join(outDir, 'py', 'new.html'));
  assert.notEqual(await plugin.contentVersion(outDir), moved);
});

test('search version is stable across traversal order and ignores non-content build files', async (t) => {
  const outDir = await mkdtemp(path.join(os.tmpdir(), 'search-version-'));
  t.after(() => rm(outDir, {recursive: true, force: true}));
  await writeFile(path.join(outDir, 'b.html'), 'B');
  await writeFile(path.join(outDir, 'a.html'), 'A');
  const first = await plugin.contentVersion(outDir);
  await rm(path.join(outDir, 'b.html'));
  await writeFile(path.join(outDir, 'b.html'), 'B');
  await writeFile(path.join(outDir, 'asset.js'), 'changed');
  assert.equal(await plugin.contentVersion(outDir), first);
  await writeFile(path.join(outDir, 'sitemap.xml'), '<urlset/>');
  assert.notEqual(await plugin.contentVersion(outDir), first);
});

test('Algolia reindexing runs on main pushes or manual requests without a schedule', async () => {
  const yaml = require('js-yaml');
  const workflow = yaml.load(await readFile(path.resolve(__dirname, '../../.github/workflows/algolia-index.yml'), 'utf8'));
  assert.deepEqual(Object.keys(workflow.on).sort(), ['push', 'workflow_dispatch']);
  assert.deepEqual(workflow.on.push, {branches: ['main']});
  assert.equal(workflow.jobs.refresh.if, "github.ref == 'refs/heads/main'");
  assert.equal(workflow.on.workflow_dispatch.inputs.force.type, 'boolean');
  assert.equal(workflow.jobs.refresh.steps.find((step) => step.id === 'refresh').env.ALGOLIA_FORCE_REINDEX, '${{ inputs.force }}');
});
