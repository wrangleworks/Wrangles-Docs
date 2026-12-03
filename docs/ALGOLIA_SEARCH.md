# Algolia search

The navbar uses Algolia DocSearch v5 for keyword search across the main documentation
and the Python Registry. The adapter also provides `/search`. AI is a later addition.

## Account configuration

- Application: `TXAV6VOOEY` (My First Application).
- Index: **`Wrangles Docs`** (exact spelling, including the space).
- Crawler: `32b89f26-827f-43a7-bd5a-c818c7edd802`.
- Site: <https://docs.wrangles.com/>.
- Sitemap: <https://docs.wrangles.com/sitemap.xml>.

The public search-only key is configured in `wrangles-docs/docusaurus.config.js`.
Write keys and Crawler API credentials must never appear in frontend configuration
or committed files. `contextualSearch: false` lets a query find both documentation
collections from any page. Search analytics/Insights are disabled.

## Automatic indexing after deployment

Each production build writes `/algolia-index.json` with a hash of its generated HTML
and sitemap. **Refresh Algolia search index** checks that manifest after a successful
**Publish Latest**, every five minutes, and when manually triggered. GitHub scheduled
runs can be delayed; this is eventual refresh, not an instantaneous deployment hook.

Publishing the Docker image does not deploy it. The watcher sees a changed manifest
only after the new image reaches the public site, including when Portainer is
redeployed manually. It triggers the existing crawler's full reindex, waits for
completion, and records the last completed content version in an Actions cache.
Unchanged content needs no crawl. Rollbacks are crawled again. A busy crawler,
blocked crawl, failed URLs, timeout, or deployment change during the crawl leaves the version
unrecorded so a later check can retry. Cache eviction can cause an extra full crawl.

The workflow needs these encrypted repository Actions secrets:

| Secret | Value from Algolia Crawler → Settings → Crawler Public API |
| --- | --- |
| `ALGOLIA_CRAWLER_USER_ID` | Crawler User ID |
| `ALGOLIA_CRAWLER_API_KEY` | Crawler API key |

These are separate from the application's Search and Write API keys. The Crawler
Public API credential can manage all crawlers in its account; this workflow calls
only the fixed Wrangles Docs crawler. It does not create crawlers or rewrite their
configuration. Keep the workflow and secrets limited to trusted repository code.

## First rollout

1. Add the two Actions secrets under **Settings → Secrets and variables → Actions**.
2. Merge the search integration PR and wait for **Publish Latest** to succeed.
3. Redeploy the latest Docker image using the existing deployment process.
4. Check that <https://docs.wrangles.com/algolia-index.json> returns a version.
5. Run **Actions → Refresh Algolia search index → Run workflow**, or wait for the
   next scheduled check. Check that the run reports a completed crawl.
6. Search for `structure.split_text`, `ai.decisions`, and a main docs topic.
   Open a result and check its heading/anchor.

Crawler URL failures and publishing safety checks are shown in the
[crawler overview](https://dashboard.algolia.com/apps/TXAV6VOOEY/crawler/crawler/32b89f26-827f-43a7-bd5a-c818c7edd802/overview).
If the workflow says the crawler is blocked, inspect that page before retrying.

The extractor uses actual `h1`–`h6` headings and paragraph/list/table-row content.
Parameter names are content, rather than artificial headings for every table cell.
Long aggregated content is split into overlapping 1,200-character records. This
keeps the complete text searchable without exceeding Algolia's per-record size
limit or its per-page record count. Canonical URLs are respected. URL Tester
verified Extract (65 records), Format (73), and Select (90) after this change.

## Development checks

Requires Node.js 20+ (CI uses Node.js 22) and Python 3.

```sh
python3 scripts/test_sync_algolia_index.py
cd wrangles-docs
npm ci
npm run check:registry
npm run build
npm run serve -- --host 127.0.0.1 --port 3008
```

The DocSearch adapter requires Docusaurus 3.10.2 or newer in the 3.x release line.
See [Algolia's adapter documentation](https://docsearch.algolia.com/docs/packages/docusaurus-adapter/getting-started/).
