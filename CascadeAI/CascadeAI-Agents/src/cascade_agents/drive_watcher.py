"""Polls Google Drive for new file uploads and kicks off the pipeline.

Unlike the BaseAgent subclasses (which *consume* from Redis), the
DriveWatcher *produces* to Redis — it is the entry-point of the
pipeline when a user uploads a file to the watched Google Drive folder.
"""

import logging
import time
from datetime import datetime, timezone
from uuid import uuid4

from .config import Settings
from .gdrive_client import GDriveClient
from .models.messages import PipelineStartMessage
from .redis_client import RedisClient

logger = logging.getLogger(__name__)


class DriveWatcher:
    def __init__(
        self,
        gdrive_client: GDriveClient,
        redis_client: RedisClient,
        settings: Settings,
    ) -> None:
        self._gdrive = gdrive_client
        self._redis = redis_client
        self._settings = settings
        self._seen_file_ids: set[str] = set()
        self._last_poll: datetime = datetime.now(timezone.utc)

    # ------------------------------------------------------------------
    # Public
    # ------------------------------------------------------------------

    def run(self) -> None:
        """Blocking loop — call from a daemon thread."""
        interval = self._settings.gdrive_poll_interval_seconds
        logger.info(
            "DriveWatcher started (folder=%s, poll every %ds)",
            self._settings.gdrive_folder_id or "<entire Drive>",
            interval,
        )

        while True:
            try:
                self._poll()
            except Exception:
                logger.exception("DriveWatcher poll error")

            time.sleep(interval)

    # ------------------------------------------------------------------
    # Internal
    # ------------------------------------------------------------------

    def _poll(self) -> None:
        logger.debug("Polling GDrive since %s (seen %d files)", self._last_poll.isoformat(), len(self._seen_file_ids))
        new_files = self._gdrive.find_new_files(since=self._last_poll)
        logger.debug("GDrive returned %d file(s)", len(new_files))

        for file in new_files:
            file_id = file.get("id")
            if not file_id or file_id in self._seen_file_ids:
                continue

            self._seen_file_ids.add(file_id)

            file_name = file.get("name", "unknown")
            run_id = uuid4()

            logger.info(
                "New file detected: %s (%s) — starting run %s",
                file_name, file_id, run_id,
            )

            msg = PipelineStartMessage(
                runId=run_id,
                transcriptFileId=file_id,
                transcriptFileName=file_name,
            )
            self._redis.publish(self._settings.channel_start, msg)

        self._last_poll = datetime.now(timezone.utc)
