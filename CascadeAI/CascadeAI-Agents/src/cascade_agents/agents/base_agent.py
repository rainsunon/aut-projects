import json
import logging
import re
from abc import ABC, abstractmethod

from ..config import Settings
from ..gdrive_client import GDriveClient
from ..github_client import GithubClient
from ..gmail_client import GmailClient
from ..llm.base import LLMClient
from ..models.messages import PipelineFailedMessage
from ..redis_client import RedisClient


class BaseAgent(ABC):
    """Base class for all pipeline agents."""

    agent_name: str  # Override in subclass

    def __init__(
        self,
        redis_client: RedisClient,
        llm_client: LLMClient,
        settings: Settings,
        gdrive_client: GDriveClient | None = None,
        github_client: GithubClient | None = None,
        gmail_client: GmailClient | None = None,
    ) -> None:
        self.redis = redis_client
        self.llm = llm_client
        self.settings = settings
        self.gdrive = gdrive_client
        self.github = github_client
        self.gmail = gmail_client
        self.logger = logging.getLogger(self.__class__.__name__)

    @staticmethod
    def parse_llm_json(text: str) -> dict:
        """Extract and parse JSON from an LLM response, stripping markdown fences if present."""
        # Try direct parse first
        stripped = text.strip()
        try:
            return json.loads(stripped)
        except json.JSONDecodeError:
            pass

        # Strip markdown code fences: ```json ... ``` or ``` ... ```
        match = re.search(r"```(?:json)?\s*\n?(.*?)```", stripped, re.DOTALL)
        if match:
            return json.loads(match.group(1).strip())

        # Last resort: find first { ... last }
        start = stripped.find("{")
        end = stripped.rfind("}")
        if start != -1 and end != -1:
            return json.loads(stripped[start : end + 1])

        raise ValueError(f"Could not extract JSON from LLM response: {stripped[:200]}")

    @abstractmethod
    def handle_message(self, raw_data: str) -> None:
        """Process a single incoming message."""
        ...

    @abstractmethod
    def get_stream(self) -> str:
        """Return the stream key this agent listens on."""
        ...

    @abstractmethod
    def get_group(self) -> str:
        """Return the consumer group name for this agent."""
        ...

    def _safe_handle(self, raw_data: str) -> None:
        """Wrap handle_message with error handling and failure publishing."""
        run_id = None
        try:
            data = json.loads(raw_data)
            run_id = data.get("runId")
            self.handle_message(raw_data)
        except Exception as e:
            self.logger.exception("Agent %s failed: %s", self.agent_name, e)
            if run_id:
                try:
                    self.redis.publish(
                        self.settings.channel_failed,
                        PipelineFailedMessage(
                            runId=run_id,
                            agent=self.agent_name,
                            error=str(e),
                        ),
                    )
                except Exception as pub_err:
                    self.logger.exception(
                        "Failed to publish failure message for run %s: %s",
                        run_id, pub_err,
                    )

    def run(self) -> None:
        """Start the blocking listen loop for this agent."""
        self.redis.listen_stream(
            stream=self.get_stream(),
            group=self.get_group(),
            consumer=self.agent_name,
            callback=self._safe_handle,
        )
