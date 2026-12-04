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

## Index updates

**Refresh Algolia search index** is available in GitHub Actions with
**`workflow_dispatch` only**. It runs only when manually requested. It has no
schedule, push trigger, or **Publish Latest** completion trigger.

To refresh the index manually:

1. Wait for **Publish Latest** to succeed and redeploy the latest Docker image
   using the existing deployment process.
2. Open [Actions → Refresh Algolia search index](https://github.com/wrangleworks/Wrangles-Docs/actions/workflows/algolia-index.yml),
   click **Run workflow**, select **main**, and leave **Reindex even if the deployed
   documentation has not changed** checked for a full manual reindex.
3. Click **Run workflow**. The run checks the live docs manifest and credentials,
   starts one full crawl, and waits for completion. If a crawl is already running,
   it skips starting a second one; rerun manually after the current crawl finishes.
4. After a successful run, search for `structure.split_text`, `ai.decisions`,
   and a main docs topic. Check the destination headings and anchors.

The workflow uses the encrypted repository Actions secrets
`ALGOLIA_CRAWLER_USER_ID` and `ALGOLIA_CRAWLER_API_KEY`. Both must come from the
same **Algolia → Data sources → Crawler → Settings → Crawler API** page. These
are separate from the application ID and the application's Search/Write keys.
The public frontend does not need these credentials.

Failures identify whether the **Live docs manifest** or **Algolia Crawler API**
failed, the HTTP method/path, and the status code. A Crawler API 401/403 points to
the credential pair or account access. Credentials and response bodies are never
printed. No failure schedules another run; retries are manual while this workflow
is being validated.

The [crawler overview](https://dashboard.algolia.com/apps/TXAV6VOOEY/crawler/crawler/32b89f26-827f-43a7-bd5a-c818c7edd802/overview)
also supports manually starting a crawl and inspecting **Monitoring**.

The frontend continues using the existing **Wrangles Docs** index. It does not
need Crawler API credentials. Any schedule configured inside Algolia is managed
separately in its dashboard.

The workflow uses the build's `/algolia-index.json` manifest and
`scripts/sync_algolia_index.py` helper. Unchecking the force option skips the crawl
when the live version matches the last successfully indexed version. The checkpoint
is recorded only after a completed crawl without failed URLs.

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
