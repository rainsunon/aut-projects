"""Google Drive client powered by Composio SDK.

Exposes two operations used by the pipeline:
 - find_new_files(): discover recently created files in a watched folder
 - download_file():  fetch the text content of a file by its Drive ID
"""

import logging
import os
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from composio import ComposioToolSet

from .config import Settings

logger = logging.getLogger(__name__)


class GDriveClient:
    def __init__(self, settings: Settings) -> None:
        self._toolset = ComposioToolSet(api_key=settings.composio_api_key)
        self._folder_id = settings.gdrive_folder_id
        self._connected_account_id = settings.composio_connected_account_id

    # ------------------------------------------------------------------
    # Discovery
    # ------------------------------------------------------------------

    def find_new_files(self, since: datetime) -> list[dict]:
        """Return files created in the watched folder after *since*.

        Each item is a dict with at least ``id``, ``name``, ``mimeType``.
        """
        since_rfc3339 = since.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S")
        query = f"createdTime > '{since_rfc3339}' and trashed = false"
        if self._folder_id:
            query += f" and '{self._folder_id}' in parents"

        result = self._toolset.execute_action(
            action="GOOGLEDRIVE_FIND_FILE",
            params={
                "q": query,
                "orderBy": "createdTime desc",
                "pageSize": 50,
            },
            connected_account_id=self._connected_account_id,
        )

        if not result.get("successful"):
            logger.error("Drive file search failed: %s", result.get("error"))
            return []

        files = result.get("data", {}).get("files", [])
        logger.info("Found %d new file(s) in Google Drive since %s", len(files), since_rfc3339)
        return files

    # ------------------------------------------------------------------
    # Content retrieval
    # ------------------------------------------------------------------

    def download_file(self, file_id: str, mime_type: str | None = None) -> str:
        """Download a file's content as text.

        For Google Workspace files (Docs, Sheets, …), pass *mime_type* to
        export in a specific format (defaults to ``text/plain``).
        """
        params: dict = {"fileId": file_id}
        if mime_type:
            params["mime_type"] = mime_type

        result = self._toolset.execute_action(
            action="GOOGLEDRIVE_DOWNLOAD_FILE",
            params=params,
            connected_account_id=self._connected_account_id,
        )

        if not result.get("successful"):
            raise RuntimeError(f"Failed to download file {file_id}: {result.get('error')}")

        data = result.get("data", {})

        # Composio may return a local file path directly in data
        file_path = data.get("file") or data.get("file_path") or data.get("path")
        if file_path and os.path.isfile(file_path):
            logger.info("Reading downloaded file from local path: %s", file_path)
            return Path(file_path).read_text(encoding="utf-8", errors="replace")

        content_data = data.get("downloaded_file_content", {})

        # SDK sometimes returns the content directly as a string
        if isinstance(content_data, str):
            # Check if it's a file path rather than actual content
            if os.path.isfile(content_data):
                logger.info("Reading downloaded file from local path: %s", content_data)
                return Path(content_data).read_text(encoding="utf-8", errors="replace")
            return content_data

        # Inline text returned directly
        if content_data.get("text"):
            return content_data["text"]

        # Signed URL — fetch the bytes and decode
        url = content_data.get("s3url") or content_data.get("url")
        if url:
            return self._fetch_text(url)

        # Last resort: check if any value in data looks like a file path
        for val in data.values():
            if isinstance(val, str) and os.path.isfile(val):
                logger.info("Reading downloaded file from: %s", val)
                return Path(val).read_text(encoding="utf-8", errors="replace")

        raise RuntimeError(f"No downloadable content found for file {file_id}. Response data: {data}")

    def get_file_metadata(self, file_id: str) -> dict:
        """Return metadata (name, mimeType, etc.) for a single file."""
        result = self._toolset.execute_action(
            action="GOOGLEDRIVE_GET_FILE_METADATA",
            params={
                "fileId": file_id,
                "fields": "id,name,mimeType,createdTime,modifiedTime,size",
            },
            connected_account_id=self._connected_account_id,
        )

        if not result.get("successful"):
            raise RuntimeError(f"Failed to get metadata for file {file_id}: {result.get('error')}")

        return result.get("data", {})

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    @staticmethod
    def _fetch_text(url: str) -> str:
        """Download content from a signed URL and decode as UTF-8."""
        with urllib.request.urlopen(url) as resp:
            return resp.read().decode("utf-8", errors="replace")
