from ..models.messages import (
    RequirementsDoneMessage,
    RequirementsSpec,
    TranscriptDoneMessage,
)
from .base_agent import BaseAgent

SYSTEM_PROMPT = """\
You are a software requirements analyst. Given a meeting transcript and action items, \
extract a single structured requirement specification.

Return a JSON object with exactly these fields:
- "title": concise requirement title (string)
- "description": detailed description of what needs to be built (string)
- "priority": one of "LOW", "MEDIUM", "HIGH" (string)
- "acceptanceCriteria": array of testable acceptance criteria (array of strings)

Return ONLY valid JSON, no markdown fences or extra text."""


class RequirementsAgent(BaseAgent):
    agent_name = "RequirementsAgent"

    def get_stream(self) -> str:
        return self.settings.channel_transcript_done

    def get_group(self) -> str:
        return "requirements-agent"

    def handle_message(self, raw_data: str) -> None:
        msg = TranscriptDoneMessage.model_validate_json(raw_data)
        self.logger.info("Extracting requirements for run=%s", msg.runId)

        llm_response = self.llm.complete(
            system_prompt=SYSTEM_PROMPT,
            user_message=(
                f"Meeting Transcript:\n{msg.transcript}\n\n"
                f"Action Items:\n"
                + "\n".join(f"- {item}" for item in msg.actionItems)
            ),
        )

        result = self.parse_llm_json(llm_response)

        spec = RequirementsSpec(
            title=result["title"],
            description=result["description"],
            priority=result.get("priority", "MEDIUM"),
            acceptanceCriteria=result.get("acceptanceCriteria", []),
        )

        done_msg = RequirementsDoneMessage(
            runId=msg.runId,
            requirementsSpec=spec,
        )

        self.redis.publish(self.settings.channel_requirements_done, done_msg)
        self.logger.info("Requirements extraction complete for run=%s", msg.runId)
