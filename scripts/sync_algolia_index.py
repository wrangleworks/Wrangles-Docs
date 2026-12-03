"""Reindex the existing crawler only after new documentation is actually live."""

import base64
import json
import os
from pathlib import Path
import re
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


VERSION_URL = "https://docs.wrangles.com/algolia-index.json"
CRAWLER_URL = "https://crawler.algolia.com/api/1/crawlers/32b89f26-827f-43a7-bd5a-c818c7edd802"
STATE_FILE = Path(".algolia-index-state/last-indexed.json")


def request_json(url, *, method="GET", authorization=None):
    headers = {"Accept": "application/json", "User-Agent": "Wrangles-Docs-index-refresh/1"}
    if authorization:
        headers["Authorization"] = authorization
    else:
        headers["Cache-Control"] = "no-cache"
    request = Request(url, method=method, headers=headers)
    with urlopen(request, timeout=30) as response:
        return json.load(response)


def deployed_version():
    try:
        document = request_json(VERSION_URL)
    except HTTPError as error:
        if error.code == 404:
            return None  # Before the first deployment containing this integration.
        raise
    version = document.get("version") if isinstance(document, dict) else None
    if not isinstance(version, str) or not re.fullmatch(r"[0-9a-f]{64}", version):
        raise ValueError("The live search version manifest is invalid")
    return version


def crawler_request(path="", *, method="GET"):
    user = os.environ.get("ALGOLIA_CRAWLER_USER_ID", "")
    key = os.environ.get("ALGOLIA_CRAWLER_API_KEY", "")
    if not user or not key:
        raise ValueError("Set ALGOLIA_CRAWLER_USER_ID and ALGOLIA_CRAWLER_API_KEY in Actions secrets")
    token = base64.b64encode(f"{user}:{key}".encode()).decode()
    return request_json(CRAWLER_URL + path, method=method, authorization="Basic " + token)


def sync(state_file=STATE_FILE, *, sleep=time.sleep, monotonic=time.monotonic, timeout=2400):
    version = deployed_version()
    if version is None:
        print("The search integration is not deployed yet; no crawl requested.")
        return False
    previous = json.loads(state_file.read_text()) if state_file.exists() else {}
    if previous.get("version") == version:
        print("Live docs match the last completed crawl; no crawl needed.")
        return False

    status = crawler_request()
    if status.get("blocked"):
        raise ValueError("Algolia has blocked the crawler; inspect its Overview before retrying")
    if status.get("running") or status.get("reindexing"):
        print("A crawl is already running; the next check will retry this deployed version.")
        return False
    prior_start = status.get("lastReindexStartedAt")
    task = crawler_request("/reindex", method="POST")
    task_id = task.get("taskId")
    if not isinstance(task_id, str) or not re.fullmatch(r"[\w-]+", task_id):
        raise ValueError("Crawler API did not return a valid task ID")
    print("Requested a full reindex of the deployed documentation.")

    deadline = monotonic() + timeout
    while monotonic() < deadline:
        sleep(10)
        task_status = crawler_request(f"/tasks/{task_id}")
        if task_status.get("pending") is not False:
            continue
        status = crawler_request()
        if status.get("blocked"):
            raise ValueError("Crawler was blocked; the deployment will be retried after it is fixed")
        started = status.get("lastReindexStartedAt")
        ended = status.get("lastReindexEndedAt")
        if (started and started != prior_start and ended and ended >= started
                and not status.get("running") and not status.get("reindexing")):
            stats = crawler_request("/stats/urls")
            failures = sum(group.get("nbUrls", 0) for group in stats.get("data", [])
                           if group.get("status") == "FAILED")
            if failures:
                raise ValueError(f"Crawler finished with {failures} failed URLs; inspect Monitoring")
            if deployed_version() != version:
                print("Docs changed during the crawl; leaving the new version for the next check.")
                return False
            state_file.parent.mkdir(parents=True, exist_ok=True)
            state_file.write_text(json.dumps({"version": version}) + "\n")
            print("Crawl completed; recorded the deployed documentation version.")
            return True
    raise TimeoutError("Crawler did not finish within 40 minutes; no completed version recorded")


if __name__ == "__main__":
    try:
        updated = sync()
        if os.environ.get("GITHUB_OUTPUT"):
            with open(os.environ["GITHUB_OUTPUT"], "a") as output:
                output.write(f"updated={str(updated).lower()}\n")
    except (HTTPError, URLError, ValueError, TimeoutError, OSError) as error:
        # Never print request headers, credentials or a provider response body.
        print(f"Index refresh failed: {type(error).__name__}: {error}")
        raise SystemExit(1)
