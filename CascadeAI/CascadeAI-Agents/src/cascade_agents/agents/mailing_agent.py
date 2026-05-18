from ..models.messages import (
    PipelineCompleteMessage,
    PrApprovedMessage,
)
from .base_agent import BaseAgent

SYSTEM_PROMPT = """\
You are a professional technical writer. Given details about a pull request that was \
reviewed and approved by a junior or mid level engineer, compose a concise email to the senior engineer informing them \
about the requirement and the associated pull request. Also request them to review the PR and merge it if everything looks good.

Return a JSON object with exactly these fields:
- "subject": a clear, concise email subject line (string)
- "body": the full email body in plain text (string)

Return ONLY valid JSON, no markdown fences or extra text."""


class MailingAgent(BaseAgent):
    agent_name = "MailingAgent"

    def get_stream(self) -> str:
        return self.settings.channel_pr_approved

    def get_group(self) -> str:
        return "mailing-agent"

    def handle_message(self, raw_data: str) -> None:
        msg = PrApprovedMessage.model_validate_json(raw_data)
        self.logger.info("Composing email for run=%s to %s", msg.runId, msg.seniorEngineerEmail)

        llm_response = self.llm.complete(
            system_prompt=SYSTEM_PROMPT,
            user_message=(
                f"A pull request has been reviewed and approved.\n\n"
                f"PR URL: {msg.prUrl or 'N/A'}\n"
                f"Reviewer: {msg.reviewerEmail}\n"
                f"Reviewer Notes: {msg.notes or 'None'}\n\n"
                f"Please compose an email to the senior engineer at {msg.seniorEngineerEmail} "
                f"informing them about this approved PR."
            ),
        )

        result = self.parse_llm_json(llm_response)
        subject = result.get("subject", "PR Approved - Action Required")
        body = result.get("body", "A pull request has been approved and is ready for your review.")

        self.logger.info("Email composed for run=%s, subject=%s", msg.runId, subject)

        if self.gmail:
            self.gmail.send_email(to=msg.seniorEngineerEmail, subject=subject, body=body)
            self.logger.info("Email sent via Gmail to %s", msg.seniorEngineerEmail)
        else:
            self.logger.info(
                "No Gmail client configured, logging email.\nTO: %s\nSUBJECT: %s\nBODY:\n%s",
                msg.seniorEngineerEmail, subject, body,
            )

        complete_msg = PipelineCompleteMessage(
            runId=msg.runId,
            emailSent=True,
            recipientEmail=msg.seniorEngineerEmail,
        )
        self.redis.publish(self.settings.channel_complete, complete_msg)
        self.logger.info("Pipeline complete for run=%s", msg.runId)
