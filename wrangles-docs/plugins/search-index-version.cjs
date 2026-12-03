const {createHash} = require('node:crypto');
const {readdir, readFile, writeFile} = require('node:fs/promises');
const path = require('node:path');

async function contentVersion(outDir) {
  const hash = createHash('sha256');
  async function visit(relative = '') {
    const entries = await readdir(path.join(outDir, relative), {withFileTypes: true});
    entries.sort((a, b) => a.name.localeCompare(b.name, 'en'));
    for (const entry of entries) {
      const name = path.posix.join(relative, entry.name);
      if (entry.isDirectory()) {
        await visit(name);
      } else if (entry.isFile() && (name.endsWith('.html') || name === 'sitemap.xml')) {
        const content = await readFile(path.join(outDir, name));
        // Paths and lengths also detect moved and deleted pages.
        hash.update(`${name}\0${content.length}\0`);
        hash.update(content);
      }
    }
  }
  await visit();
  return hash.digest('hex');
}

module.exports = function searchIndexVersion() {
  return {
    name: 'search-index-version',
    async postBuild({outDir}) {
      const version = await contentVersion(outDir);
      await writeFile(path.join(outDir, 'algolia-index.json'), `${JSON.stringify({version})}\n`);
    },
  };
};
module.exports.contentVersion = contentVersion;
