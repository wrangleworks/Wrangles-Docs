import base64
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError, URLError

import sync_algolia_index as index


A = "a" * 64
B = "b" * 64
IDLE = {"running": False, "reindexing": False, "lastReindexStartedAt": "2026-01-01"}
FINISHED = {**IDLE, "lastReindexStartedAt": "2026-02-01", "lastReindexEndedAt": "2026-02-02"}


class IndexRefreshTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.state = Path(self.directory.name) / "state.json"

    def run_sync(self):
        return index.sync(self.state, sleep=lambda _: None)

    def test_unchanged_deployment_does_not_contact_crawler(self):
        self.state.write_text(json.dumps({"version": A}))
        with patch.object(index, "deployed_version", return_value=A), patch.object(index, "crawler_request") as api:
            self.assertFalse(self.run_sync())
            api.assert_not_called()

    def test_rollback_is_indexed_again_and_state_waits_for_completion(self):
        self.state.write_text(json.dumps({"version": B}))
        responses = [IDLE, {"taskId": "task-1"}, {"pending": True}, {"pending": False}, FINISHED, {"data": []}]
        with patch.object(index, "deployed_version", return_value=A), patch.object(index, "crawler_request", side_effect=responses) as api:
            self.assertTrue(self.run_sync())
            self.assertEqual(json.loads(self.state.read_text()), {"version": A})
            self.assertIn(unittest.mock.call("/reindex", method="POST"), api.call_args_list)

    def test_busy_crawler_keeps_previous_version_for_retry(self):
        self.state.write_text(json.dumps({"version": A}))
        with patch.object(index, "deployed_version", return_value=B), patch.object(index, "crawler_request", return_value={"reindexing": True}) as api:
            self.assertFalse(self.run_sync())
            api.assert_called_once_with()
            self.assertEqual(json.loads(self.state.read_text()), {"version": A})

    def test_blocked_crawl_never_marks_deployment_completed(self):
        with patch.object(index, "deployed_version", return_value=A), patch.object(index, "crawler_request", side_effect=[IDLE, {"taskId": "task-1"}, {"pending": False}, {"blocked": True}]):
            with self.assertRaises(ValueError):
                self.run_sync()
            self.assertFalse(self.state.exists())

    def test_deployment_changed_during_crawl_is_retried(self):
        with patch.object(index, "deployed_version", side_effect=[A, B]), patch.object(index, "crawler_request", side_effect=[IDLE, {"taskId": "task-1"}, {"pending": False}, FINISHED, {"data": []}]):
            self.assertFalse(self.run_sync())
            self.assertFalse(self.state.exists())

    def test_failed_urls_do_not_record_success(self):
        responses = [IDLE, {"taskId": "task-1"}, {"pending": False}, FINISHED,
                     {"data": [{"status": "FAILED", "nbUrls": 3}]}]
        with patch.object(index, "deployed_version", return_value=A), patch.object(index, "crawler_request", side_effect=responses), self.assertRaisesRegex(ValueError, "3 failed URLs"):
            self.run_sync()
        self.assertFalse(self.state.exists())

    def test_timeout_never_records_success(self):
        with patch.object(index, "deployed_version", return_value=A), patch.object(index, "crawler_request", side_effect=[IDLE, {"taskId": "task-1"}]), self.assertRaises(TimeoutError):
            index.sync(self.state, timeout=0)
        self.assertFalse(self.state.exists())

    def test_before_first_deployment_does_not_contact_crawler(self):
        with patch.object(index, "deployed_version", return_value=None), patch.object(index, "crawler_request") as api:
            self.assertFalse(self.run_sync())
            api.assert_not_called()

    def test_live_manifest_must_contain_a_content_hash(self):
        for document in [{"version": "main"}, {}, "<!doctype html>"]:
            with self.subTest(document=document), patch.object(index, "request_json", return_value=document), self.assertRaises(ValueError):
                index.deployed_version()

    def test_force_reindexes_unchanged_docs(self):
        self.state.write_text(json.dumps({"version": A}))
        responses = [IDLE, {"taskId": "task-1"}, {"pending": False}, FINISHED, {"data": []}]
        with patch.object(index, "deployed_version", return_value=A), patch.object(index, "crawler_request", side_effect=responses) as api:
            self.assertTrue(index.sync(self.state, force=True, sleep=lambda _: None))
            self.assertIn(unittest.mock.call("/reindex", method="POST"), api.call_args_list)

    def test_crawler_403_identifies_service_without_leaking_credentials_or_response(self):
        error = HTTPError(index.CRAWLER_URL, 403, "Forbidden", {}, io.BytesIO(b"provider-secret"))
        with patch.object(index, "urlopen", side_effect=error), self.assertRaises(index.RequestFailure) as result:
            index.request_json(index.CRAWLER_URL, authorization="Basic private-token")
        message = str(result.exception)
        self.assertIn("Algolia Crawler API: HTTP 403", message)
        self.assertIn("Crawler > Settings", message)
        self.assertNotIn("provider-secret", message)
        self.assertNotIn("private-token", message)

    def test_docs_403_is_distinct_from_crawler_credentials(self):
        error = HTTPError(index.VERSION_URL, 403, "Forbidden", {}, None)
        with patch.object(index, "urlopen", side_effect=error), self.assertRaisesRegex(index.RequestFailure, "Live docs manifest: HTTP 403"):
            index.deployed_version()

    def test_missing_deployed_manifest_is_still_a_skip(self):
        error = HTTPError(index.VERSION_URL, 404, "Not Found", {}, None)
        with patch.object(index, "urlopen", side_effect=error):
            self.assertIsNone(index.deployed_version())

    def test_json_and_network_errors_do_not_print_response_details(self):
        with patch.object(index, "urlopen", return_value=io.BytesIO(b"private-response")), self.assertRaisesRegex(index.RequestFailure, "invalid JSON"):
            index.request_json(index.VERSION_URL)
        with patch.object(index, "urlopen", side_effect=URLError("private-detail")), self.assertRaises(index.RequestFailure) as result:
            index.request_json(index.VERSION_URL)
        self.assertNotIn("private-detail", str(result.exception))

    def test_copy_pasted_credentials_have_surrounding_whitespace_removed(self):
        with patch.dict(os.environ, {"ALGOLIA_CRAWLER_USER_ID": " user\n", "ALGOLIA_CRAWLER_API_KEY": " key\n"}), patch.object(index, "request_json", return_value=IDLE) as request:
            index.crawler_request()
        authorization = request.call_args.kwargs["authorization"]
        self.assertEqual(base64.b64decode(authorization.removeprefix("Basic ")).decode(), "user:key")


if __name__ == "__main__":
    unittest.main()
