const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const {validateColumnSemantics, sampleValue} = require('./compile-registry.cjs');

test('catalog keys determine placement without changing recipe names or editorial content', () => {
  const {entryGroup, entryAnchor, entryRoute} = require('./compile-registry.cjs');
  const entry = {metadata: {wrangle_key: 'lookup.semantic', namespace: 'lookup',
    slug: 'lookup/semantic', title: 'My edited title', sources: []},
    catalog: {catalog_id: '81', catalog_key: 'standardize.lookup'}, catalog_name_status: 'active'};
  assert.equal(entryRoute(entry), '/py/namespaces/standardize#lookup');
  assert.equal(entry.metadata.title, 'My edited title');
  assert.equal(entry.metadata.wrangle_key, 'lookup.semantic');
  entry.catalog.catalog_key = 'lookup';
  assert.equal(entryGroup(entry), 'other');
  assert.equal(entryAnchor(entry), 'lookup');
  entry.catalog_name_status = 'legacy';
  assert.equal(entryAnchor(entry), 'legacy-lookup-semantic');
  entry.catalog = {catalog_id: null, catalog_key: 'lookup.semantic'};
  assert.equal(entryRoute(entry), '/py/namespaces/lookup#semantic');
  entry.metadata.namespace = null;
  entry.metadata.sources = [{resource: 'https://example.test/wrangle-docs/split/_sources/semantic.md'}];
  assert.equal(entryGroup(entry), 'split');
});

test('legacy placement follows its history object independently of the current row', () => {
  const {entryRoute, legacyPill} = require('./compile-registry.cjs');
  const entry = {metadata: {wrangle_key: 'split.dictionary', slug: 'split/dictionary', namespace: 'split'},
    catalog_name_status: 'legacy', catalog: {catalog_id: '63', catalog_key: 'structure.split_dictionary',
      history: {'split.dictionary': {status: 'legacy', catalog_key: 'previous.dictionary'}}}};
  assert.equal(entryRoute(entry), '/py/namespaces/previous#dictionary');
  assert.match(legacyPill(entry), /Legacy/);
  entry.catalog.history['split.dictionary'].catalog_key = 'split.dictionary';
  assert.equal(entryRoute(entry), '/py/namespaces/split#dictionary');
  entry.catalog.history['split.dictionary'].catalog_key = 'structure.split_dictionary';
  assert.equal(entryRoute(entry), '/py/namespaces/structure#legacy-split-dictionary');
});

test('legacy pages keep active catalog state and receive a pill without recipe changes', () => {
  const {reconcileCatalog, legacyPill} = require('./compile-registry.cjs');
  const make = key => ({sourceFile: '/tmp/' + key + '.md', metadata: {
    wrangle_key: key, type: 'wrangle', status: 'active', title: key}});
  const legacy = make('split.dictionary');
  const current = make('structure.split_dictionary');
  const report = reconcileCatalog([legacy, current], {source: {}, entries: [{
    catalog_id: '63', catalog_key: 'structure.split_dictionary', wrangle_key: 'structure.split_dictionary',
    runtime_key: 'structure.split_dictionary', kind: 'wrangle', title: null,
    registry_path: null, status: 'active', history: {'split.dictionary': 'legacy'},
  }]});
  assert.equal(report.summary.matched_entries, 2);
  assert.equal(report.summary.conflicting_entries, 0);
  assert.equal(report.summary.entries_with_runtime_binding_differences, 0);
  assert.equal(report.summary.catalog_only_entries, 0);
  assert.match(legacyPill(legacy), />Legacy<\/span>/);
  current.metadata.slug = 'structure/split-dictionary';
  current.metadata.sources = [];
  current.metadata.namespace = 'structure';
  const pill = legacyPill(legacy, new Map([[current.metadata.wrangle_key, current]]));
  assert.match(pill, /Your existing recipes will continue to work/);
  assert.match(pill, /href="\/py\/namespaces\/structure#split-dictionary"/);
  assert.match(pill, />structure.split_dictionary<\/a>/);
  assert.match(pill, /tabIndex=\{0\}/);
  assert.equal(legacyPill(current), '');
  assert.equal(legacy.catalog.status, 'active');
  assert.equal(legacy.metadata.wrangle_key, 'split.dictionary');
});

test('page introductions come from editorial Markdown, without a second metadata description', () => {
  const {normalizePublicBody} = require('./compile-registry.cjs');
  assert.equal(normalizePublicBody('# Title\n\nOriginal introduction.'), 'Original introduction.');
  for (const [slug, original, duplicate] of [
    ['select/group-by', 'Group and aggregate the data', 'Group and aggregate the data.'],
    ['copy', 'Create a copy of columns in a dataframe.', 'Make a copy of a column or a list of columns.'],
  ]) {
    const page = fs.readFileSync(path.join(__dirname, '../registry-docs', slug + '.md'), 'utf8');
    const prose = page.split("import CopyableCode")[1].split('<details')[0];
    assert.ok(prose.includes(original));
    assert.ok(!prose.includes(duplicate));
  }
});

test('schema descriptions seed missing introductions once and preserve manual edits', () => {
  const {seedMissingIntroduction} = require('./registry-markdown.cjs');
  const metadata = {title: 'Test', wrangle_key: 'test', description: 'Manual summary.'};
  const body = '# Test\n\nOriginal manual prose.\n\n## Examples\n';
  assert.equal(seedMissingIntroduction(metadata, body, 'Schema prose.'), body);
  assert.equal(metadata.description, 'Manual summary.');
  const underHeading = '# Test\n\n## Behavior\n\nOriginal manual prose.';
  assert.equal(seedMissingIntroduction(metadata, underHeading, 'Schema prose.'), underHeading);
  assert.match(seedMissingIntroduction(metadata, '# Test\n\n## Examples', 'Schema prose.'), /Manual summary\./);
  const fresh = {title: 'Test', wrangle_key: 'test'};
  const seeded = seedMissingIntroduction(fresh, '# Test\n\n## Examples', 'Schema prose.');
  assert.match(seeded, /Schema prose\./);
  assert.equal(seedMissingIntroduction(fresh, seeded, 'Changed schema prose.'), seeded);
  const edited = seeded.replace('Schema prose.', 'My edited prose.');
  assert.equal(seedMissingIntroduction(fresh, edited, 'Changed schema prose.'), edited);
  const editorialOnly = {title: 'Test', wrangle_key: 'test'};
  assert.equal(seedMissingIntroduction(editorialOnly, body, 'Schema prose.'), body);
  assert.equal(editorialOnly.description, 'Original manual prose.');
});

test('every Registry JSON schema disclosure immediately follows Parameters', () => {
  const root = path.join(__dirname, '../registry-docs');
  let schemas = 0;
  for (const filename of fs.readdirSync(root, {recursive: true}).filter(name => name.endsWith('.md'))) {
    const content = fs.readFileSync(path.join(root, filename), 'utf8');
    assert.doesNotMatch(content, /<summary>(?:Complete configuration schema|Full operation schema \(including nested constraints\))<\/summary>/, filename);
    const summaries = [...content.matchAll(/<summary>([^<]+)<\/summary>/g)].map(match => match[1]);
    for (let index = 0; index < summaries.length; index++) {
      if (summaries[index] === 'Parameters') {
        assert.equal(summaries[index + 1], 'JSON schema', filename);
        schemas++;
      }
      if (summaries[index] === 'JSON schema') {
        assert.equal(summaries[index - 1], 'Parameters', filename);
      }
    }
  }
  assert.ok(schemas > 0, 'checked generated schema disclosures');
  const page = fs.readFileSync(path.join(__dirname, '../registry-docs/convert/case.md'), 'utf8');
  const parameters = page.indexOf('<summary>Parameters</summary>');
  assert.ok(page.indexOf('## Examples') < parameters);
  assert.ok(parameters < page.indexOf('<summary>JSON schema</summary>'));
  assert.ok(page.indexOf('<summary>JSON schema</summary>') < page.indexOf('<summary>Access</summary>'));
  assert.ok(page.indexOf('<summary>Access</summary>') < page.indexOf('<summary>Technical details</summary>'));
  assert.match(page, /<details className="ww-field-disclosure">\s*<summary>Parameters<\/summary>/);
  const connector = fs.readFileSync(path.join(__dirname, '../registry-docs/connectors/file.md'), 'utf8');
  assert.match(connector, /<details className="ww-field-disclosure">\s*<summary>Parameters<\/summary>/);
});

test('fixture JSON strings survive Markdown rendering without losing escapes', async () => {
  const {unified} = await import('unified');
  const {default: remarkParse} = await import('remark-parse');
  const {default: remarkGfm} = await import('remark-gfm');
  for (const value of [
    '{"material":"steel","voltage":18}',
    '["corded","variable speed"]',
    JSON.stringify({path: 'C:\\temp', quoted: '"hello"', pipe: 'a|b', newline: 'a\nb'}),
  ]) {
    const source = `| value |\n| --- |\n| ${sampleValue(value)} |`;
    const tree = unified().use(remarkParse).use(remarkGfm).parse(source);
    const cell = tree.children[0].children[1].children[0];
    const text = cell.children.map(node => node.value || '').join('');
    assert.equal(JSON.parse(text), value);
  }
});

const siteRoot = path.resolve(__dirname, '..');
const repositoryRoot = path.resolve(siteRoot, '..');
const contractsRoot = path.join(siteRoot, 'static', 'registry', 'contracts');
const registryManifestPath = path.join(siteRoot, 'static', 'registry', 'manifest.json');
const catalogSnapshotPath = path.join(
  siteRoot,
  'static',
  'registry',
  'catalog',
  'api-core.json',
);
const catalogReconciliationPath = path.join(
  siteRoot,
  'static',
  'registry',
  'catalog',
  'reconciliation.json',
);
const entrySchemaPath = path.join(
  repositoryRoot,
  'registry',
  'schema',
  'wrangle-entry.schema.json',
);
const recipeSchemaPath = path.join(
  siteRoot,
  'static',
  'schemas',
  'recipes',
  'registry',
  'schema.json',
);
const recipeWriterSchemaPath = path.join(
  siteRoot,
  'static',
  'schemas',
  'recipes',
  'registry',
  'recipe-writer.schema.json',
);

function parameterContract(relativeContract, parameterName) {
  const contract = JSON.parse(
    fs.readFileSync(path.join(contractsRoot, relativeContract), 'utf8'),
  );
  return contract.parameters.find((parameter) => parameter.name === parameterName);
}

test('column semantics are optional and accept every supported cardinality', () => {
  assert.deepEqual(validateColumnSemantics({schema: {type: 'boolean'}}), []);

  const validParameters = [
    {
      column_semantics: {role: 'reference', cardinality: 'scalar'},
      schema: {type: ['string', 'null']},
    },
    {
      column_semantics: {role: 'reference', cardinality: 'list'},
      schema: {type: 'array', items: {type: ['string', 'integer']}},
    },
    {
      column_semantics: {role: 'destination', cardinality: 'scalar_or_list'},
      schema: {
        type: ['string', 'integer', 'array', 'null'],
        items: {type: ['string', 'integer']},
      },
    },
  ];

  for (const parameter of validParameters) {
    assert.deepEqual(validateColumnSemantics(parameter), []);
  }
});

test('column semantics reject unknown fields, invalid roles, and schema mismatches', () => {
  assert.deepEqual(
    validateColumnSemantics({
      column_semantics: {role: 'source', cardinality: 'scalar', effect: 'add'},
      schema: {type: ['string', 'array'], items: {type: 'string'}},
    }),
    [
      'column_semantics has unknown field effect',
      'column_semantics.role must be one of: reference, destination',
      'column_semantics.cardinality scalar does not match schema shape scalar_or_list',
    ],
  );
  assert.deepEqual(
    validateColumnSemantics({
      column_semantics: {role: 'destination', cardinality: 'scalar'},
      schema: {type: 'boolean'},
    }),
    [
      'schema accepts unsupported parameter value type boolean; object, mapping, nested-list, and other indirect locations require a future locator vocabulary',
    ],
  );
});

test('column semantics reject non-column branches and indirect identifier locations', () => {
  assert.deepEqual(
    validateColumnSemantics({
      column_semantics: {role: 'destination', cardinality: 'scalar'},
      schema: {type: ['string', 'object']},
    }),
    [
      'schema accepts unsupported parameter value type object; object, mapping, nested-list, and other indirect locations require a future locator vocabulary',
    ],
  );
  assert.deepEqual(
    validateColumnSemantics({
      column_semantics: {role: 'reference', cardinality: 'list'},
      schema: {type: 'array'},
    }),
    [], // Column semantics annotate runtime usage without tightening permissive upstream items.
  );
  assert.deepEqual(
    validateColumnSemantics({
      column_semantics: {role: 'destination', cardinality: 'list'},
      schema: {type: 'array', items: {type: 'object'}},
    }),
    [
      'schema.items accepts unsupported array item type object; object, mapping, nested-list, and other indirect locations require a future locator vocabulary',
    ],
  );
  assert.deepEqual(
    validateColumnSemantics({
      column_semantics: {role: 'reference', cardinality: 'scalar'},
      schema: {$ref: '#/$defs/column'},
    }),
    ['schema uses $ref; indirect column locations require a future locator vocabulary'],
  );
  assert.deepEqual(
    validateColumnSemantics({
      column_semantics: {role: 'reference', cardinality: 'scalar'},
      schema: {allOf: [{type: 'string'}]},
    }),
    ['schema uses allOf; indirect column locations require a future locator vocabulary'],
  );
});

test('entry schema publishes the closed column semantics vocabulary', () => {
  const entrySchema = JSON.parse(fs.readFileSync(entrySchemaPath, 'utf8'));
  const columnSemantics = entrySchema.$defs.column_semantics;

  assert.equal(columnSemantics.additionalProperties, false);
  assert.deepEqual(columnSemantics.required, ['role', 'cardinality']);
  assert.deepEqual(columnSemantics.properties.role.enum, ['reference', 'destination']);
  assert.deepEqual(
    columnSemantics.properties.cardinality.enum,
    ['scalar', 'list', 'scalar_or_list'],
  );
  assert.deepEqual(
    entrySchema.$defs.parameter.properties.column_semantics,
    {$ref: '#/$defs/column_semantics'},
  );
});

test('compiled contracts preserve representative column semantics', () => {
  const cases = [
    [
      'standardize/clean.json',
      'input',
      {role: 'reference', cardinality: 'scalar_or_list'},
    ],
    [
      'standardize/clean.json',
      'output',
      {role: 'destination', cardinality: 'scalar_or_list'},
    ],
    ['extract/date-range.json', 'start_time', {role: 'reference', cardinality: 'scalar'}],
    ['extract/date-range.json', 'end_time', {role: 'reference', cardinality: 'scalar'}],
    ['extract/date-range.json', 'output', {role: 'destination', cardinality: 'scalar'}],
    ['drop.json', 'columns', {role: 'reference', cardinality: 'scalar_or_list'}],
    ['rename.json', 'input', {role: 'reference', cardinality: 'scalar_or_list'}],
    ['rename.json', 'output', {role: 'destination', cardinality: 'scalar_or_list'}],
  ];

  for (const [contract, parameterName, expected] of cases) {
    assert.deepEqual(parameterContract(contract, parameterName).column_semantics, expected);
  }

  for (const [contract, parameterName] of [
    ['create/column.json', 'output'],
    ['create/embeddings.json', 'input'],
    ['create/embeddings.json', 'output'],
    ['merge/coalesce.json', 'input'],
    ['merge/coalesce.json', 'output'],
  ]) {
    assert.equal(parameterContract(contract, parameterName).column_semantics, undefined);
  }
});

test('recipe schema exposes column semantics as JSON Schema annotations', () => {
  const schemas = [recipeSchemaPath, recipeWriterSchemaPath].map((filename) =>
    JSON.parse(fs.readFileSync(filename, 'utf8')),
  );

  for (const schema of schemas) {
    const wrangles = schema.$defs.wrangles.items.properties;
    assert.deepEqual(
      wrangles['standardize.clean'].properties.input['x-wrangles-column'],
      {role: 'reference', cardinality: 'scalar_or_list'},
    );
    assert.deepEqual(wrangles.drop.properties.columns['x-wrangles-column'], {
      role: 'reference',
      cardinality: 'scalar_or_list',
    });
    assert.deepEqual(
      wrangles['extract.date_range'].properties.start_time['x-wrangles-column'],
      {role: 'reference', cardinality: 'scalar'},
    );
    assert.deepEqual(
      wrangles['extract.date_range'].properties.output['x-wrangles-column'],
      {role: 'destination', cardinality: 'scalar'},
    );
    assert.equal(wrangles['create.column'].properties.output['x-wrangles-column'], undefined);
    assert.equal(wrangles['create.embeddings'].properties.input['x-wrangles-column'], undefined);
    assert.equal(wrangles['merge.coalesce'].properties.input['x-wrangles-column'], undefined);
  }
});

test('compiled Registry publishes API Core catalog identities as strings', () => {
  const manifest = JSON.parse(fs.readFileSync(registryManifestPath, 'utf8'));
  const catalogIds = manifest.entries.map((entry) => entry.catalog_id).filter(id => id !== null);
  const convertCase = manifest.entries.find((entry) => entry.wrangle_key === 'convert.case');

  assert.equal(manifest.registry_version, '0.3.1');
  assert.equal(manifest.contract_version, '0.3');
  assert.ok(manifest.entry_count >= 98);
  assert.equal(new Set(manifest.entries.map(entry => entry.wrangle_key)).size, manifest.entries.length);
  for (const entry of manifest.entries.filter(entry => entry.catalog_id !== null)) {
    const siblings = manifest.entries.filter(other => other !== entry && other.catalog_id === entry.catalog_id);
    for (const other of siblings) assert.equal(other.catalog_key, entry.catalog_key);
  }
  assert.ok(manifest.entries.filter(entry => entry.catalog_id === null).every(entry => entry.catalog_status === 'pending-registration'));
  assert.ok(catalogIds.every((catalogId) => /^[1-9][0-9]*$/.test(catalogId)));
  assert.equal(convertCase.catalog_id, '5');
  assert.equal(convertCase.catalog_key, 'convert.case');
  assert.equal(convertCase.catalog_status, 'active');
  assert.equal(convertCase.legacy_id, '12ff4120-3613-4801-8653-99c793477fbc');
  assert.equal('id' in convertCase, false);
});

test('compiled contracts use catalog identity and retain UUID only as legacy data', () => {
  const contract = JSON.parse(
    fs.readFileSync(path.join(contractsRoot, 'convert', 'case.json'), 'utf8'),
  );

  assert.equal(contract.schema_version, '0.3');
  assert.equal(contract.catalog_id, '5');
  assert.equal(contract.catalog_key, 'convert.case');
  assert.equal(contract.catalog_status, 'active');
  assert.equal(contract.legacy_id, '12ff4120-3613-4801-8653-99c793477fbc');
  assert.equal('id' in contract, false);
});

test('catalog-only records and source differences remain explicit', () => {
  const snapshot = JSON.parse(fs.readFileSync(catalogSnapshotPath, 'utf8'));
  const reconciliation = JSON.parse(fs.readFileSync(catalogReconciliationPath, 'utf8'));
  const map = snapshot.entries.find((entry) => entry.catalog_key === 'map');

  assert.equal(snapshot.entry_count, snapshot.entries.length);
  assert.equal(new Set(snapshot.entries.map(entry => entry.catalog_id)).size, snapshot.entry_count);
  const manifest = JSON.parse(fs.readFileSync(registryManifestPath, 'utf8'));
  for (const [key, id] of Object.entries({
    'ai.answers': '149', 'ai.choose': '150', 'ai.score': '151',
    'ai.true_false': '152', 'convert.parse': '153', 'search.ai_mode': '154',
  })) {
    const entry = manifest.entries.find(record => record.wrangle_key === key);
    assert.equal(entry.catalog_id, id);
    assert.equal(entry.catalog_status, 'active');
  }
  assert.equal(reconciliation.summary.matched_connector_entries, 46);
  assert.equal(map.catalog_id, '99');
  assert.equal(typeof map.catalog_id, 'string');
  assert.deepEqual(
    reconciliation.catalog_only_entries.map((entry) => entry.catalog_key),
    snapshot.entries.filter(entry => entry.kind === 'wrangle' && !manifest.entries.some(record => record.catalog_id === entry.catalog_id)).map(entry => entry.catalog_key),
  );
  assert.deepEqual(
    reconciliation.matched_entries
      .filter((entry) => entry.catalog_status !== entry.registry_status)
      .map((entry) => entry.wrangle_key),
    ['maths', 'standardize'],
  );
  assert.equal(reconciliation.summary.conflicting_entries, 0);
  assert.equal(reconciliation.summary.entries_without_catalog_registry_path, reconciliation.matched_entries.filter(entry => entry.catalog_registry_path === null).length);
});
