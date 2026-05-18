import json
import logging
from typing import Callable

import redis
from pydantic import BaseModel

from .config import Settings

logger = logging.getLogger(__name__)


class RedisClient:
    def __init__(self, settings: Settings) -> None:
        self._conn = redis.Redis(
            host=settings.redis_host,
            port=settings.redis_port,
            db=settings.redis_db,
            decode_responses=True,
        )

    def publish(self, stream: str, message: BaseModel) -> None:
        """Publish a message to a Redis Stream via XADD."""
        payload = message.model_dump_json()
        self._conn.xadd(stream, {"payload": payload})
        logger.info("Published to stream %s: %s", stream, payload[:200])

    def ensure_group(self, stream: str, group: str) -> None:
        """Create consumer group (and stream) if they don't already exist."""
        try:
            self._conn.xgroup_create(stream, group, id="0", mkstream=True)
            logger.info("Created consumer group '%s' on stream '%s'", group, stream)
        except redis.ResponseError as e:
            if "BUSYGROUP" in str(e):
                logger.debug("Consumer group '%s' already exists on stream '%s'", group, stream)
            else:
                raise

    def listen_stream(
        self,
        stream: str,
        group: str,
        consumer: str,
        callback: Callable[[str], None],
        block_ms: int = 5000,
    ) -> None:
        """Blocking loop: read from stream with XREADGROUP, call callback, ACK."""
        self.ensure_group(stream, group)
        logger.info("Listening on stream '%s' as %s/%s", stream, group, consumer)

        while True:
            entries = self._conn.xreadgroup(
                groupname=group,
                consumername=consumer,
                streams={stream: ">"},
                count=1,
                block=block_ms,
            )
            if not entries:
                continue

            for _stream_name, messages in entries:
                for msg_id, data in messages:
                    try:
                        callback(data["payload"])
                        self._conn.xack(stream, group, msg_id)
                    except Exception:
                        logger.exception(
                            "Error processing message %s from stream %s",
                            msg_id, stream,
                        )
