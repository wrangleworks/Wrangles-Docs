# Algolia search

The navbar uses Algolia DocSearch v5 for keyword search across the main documentation
and the Python Registry. The adapter also provides `/search`. AI is ready to be
enabled once the application owner approves Agent Studio and publishes an agent.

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

## AI while approval is pending

Without `ALGOLIA_AI_AGENT_ID`, the navbar has an **Ask AI** button that opens:
**AI answers need owner approval**. It explains that the application owner must
approve access and finish setup. Keyword search stays available and the site makes
no Agent Studio requests. This is a setup message, not a live permission check.

With a published agent ID, the same navbar uses Algolia's native AI-capable search
modal and says **Search or ask AI**. The agent uses the existing application,
public search-only key, and the index configured on the published agent
(**Wrangles Docs**). `askAi.indices` is deliberately omitted: completion requests
reject spaces in index-name overrides, while keyword search supports the existing
index name. The published agent's Algolia Search tool must have the docs index
selected. Agent memory is disabled.
If an AI request fails, its error title explains that owner approval or setup may
be required; keyword search remains available. Other causes, such as network or
provider failures, are still possible.

## Enable AI after owner approval

The dashboard currently requires the application owner (`eric@wrangleworks.com`)
to enable Agent Studio. Preparing the site does not enable billing or accept
Algolia's terms on the owner's behalf.

1. The owner opens [Agent Studio → Get started](https://dashboard.algolia.com/apps/TXAV6VOOEY/generativeAi/agent-studio/get-started)
   and enables the feature.
2. In Agent Studio, create a documentation agent, configure an LLM provider using
   the provider's API credentials, and give the agent search access to **Wrangles
   Docs**. Provider credentials belong in Algolia's provider configuration.
3. Test the agent, **Publish** it, and copy its **agent ID** from **Integration help**.
4. In [Wrangles-Docs → Settings → Secrets and variables → Actions → Variables](https://github.com/wrangleworks/Wrangles-Docs/settings/variables/actions),
   click **New repository variable**. Name it **`ALGOLIA_AI_AGENT_ID`** and paste
   the published agent ID as its value. This ID is public configuration. Never
   put a provider, Admin, Write, or Crawler API key in this variable.
5. Run **Actions → Publish Latest → Run workflow**, wait for success, then redeploy
   the latest image. The variable is passed into both the CI build and Docker build.
6. Click **Search or ask AI**, enter a documentation question, and select the
   **Ask AI Assistant** suggestion. Check the answer's source links against the
   documentation.

No site code change is needed to activate a published agent. This is build-time
configuration: changing the GitHub variable requires publishing and redeploying.
To return to the approval-pending interface, clear the variable and publish again.

Suggested agent instructions:

```text
You are the WrangleWorks documentation assistant. Search the Wrangles Docs index
before answering and support factual claims with links to the retrieved pages.
Preserve recipe keys and documented parameter names in examples. Explain legacy
names when relevant. If the documentation does not establish an answer, say so.
Do not invent wrangles, parameters, or execution results. Offer documentation
guidance; do not execute recipes or modify data or account settings.
```

See [Agent Studio setup](https://docsearch.algolia.com/docs/agent-studio/getting-started/)
and [Algolia's agent publishing guide](https://www.algolia.com/doc/guides/algolia-ai/agent-studio/how-to/quickstart).
End-to-end generated answers can only be verified after the owner enables the
service and supplies a published agent.

## Index updates

**Refresh Algolia search index** runs on **pushes to `main`**, including merged
pull requests. The manual **Run workflow** button remains available on `main`.
There is no timer, schedule, pull-request trigger, or **Publish Latest** completion
trigger. Runs share one concurrency group so crawls do not overlap.

Automatic runs check the live website and skip a version already indexed
successfully. A push starts independently of **Publish Latest** and does not
redeploy the website. To index changes deployed after the automatic run, use the
manual refresh below once deployment is complete.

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
printed. No failure schedules another run; retry manually or on the next push to
`main`.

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
