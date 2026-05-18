from ..models.messages import TranscriptDoneMessage, TranscriptStartMessage
from .base_agent import BaseAgent

SYSTEM_PROMPT = """\
You are a meeting transcript processor. Given the raw text content of a meeting \
transcript file, produce a JSON response with exactly these fields:

- "transcript": a cleaned-up, well-formatted version of the transcript text
- "speakerMap": an object mapping speaker labels (e.g., "Speaker 1") to identified names
- "actionItems": an array of action items extracted from the meeting

Return ONLY valid JSON, no markdown fences or extra text."""

# Google Workspace mimeType prefix — these need export, not raw download
_WORKSPACE_PREFIX = "application/vnd.google-apps."


class TranscriptAgent(BaseAgent):
    agent_name = "TranscriptAgent"

    def get_stream(self) -> str:
        return self.settings.channel_transcript_start

    def get_group(self) -> str:
        return "transcript-agent"

    def handle_message(self, raw_data: str) -> None:
        msg = TranscriptStartMessage.model_validate_json(raw_data)
        self.logger.info(
            "Processing transcript: %s (run=%s)", msg.transcriptFileName, msg.runId
        )

        file_content = self._fetch_file_content(msg.transcriptFileId)

        llm_response = self.llm.complete(
            system_prompt=SYSTEM_PROMPT,
            user_message=(
                f"Process the following meeting transcript.\n"
                f"File Name: {msg.transcriptFileName}\n\n"
                f"--- FILE CONTENT ---\n{file_content}\n--- END ---"
            ),
        )

        result = self.parse_llm_json(llm_response)

        done_msg = TranscriptDoneMessage(
            runId=msg.runId,
            transcript=result.get("transcript", ""),
            speakerMap=result.get("speakerMap", {}),
            actionItems=result.get("actionItems", []),
        )

        self.redis.publish(self.settings.channel_transcript_done, done_msg)
        self.logger.info("Transcript processing complete for run=%s", msg.runId)

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    def _fetch_file_content(self, file_id: str) -> str:
        """Download the file content from Google Drive.

        For Google Workspace files (Docs, Sheets, …) it exports as
        plain text.  For everything else it downloads the raw bytes.
        """
        if not self.gdrive:
            raise RuntimeError("GDriveClient is required but was not provided to TranscriptAgent")

        metadata = self.gdrive.get_file_metadata(file_id)
        mime_type = metadata.get("mimeType", "")
        self.logger.info("File mimeType: %s", mime_type)

        # Google Workspace files must be exported — request plain text
        if mime_type.startswith(_WORKSPACE_PREFIX):
            return self.gdrive.download_file(file_id, mime_type="text/plain")

        return self.gdrive.download_file(file_id)
