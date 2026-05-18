"""Gmail client powered by Composio SDK.

Sends emails via the connected Gmail account.
"""

import logging

from composio import ComposioToolSet

from .config import Settings

logger = logging.getLogger(__name__)


class GmailClient:
    def __init__(self, settings: Settings) -> None:
        self._toolset = ComposioToolSet(
            api_key=settings.composio_api_key,
            entity_id=settings.gmail_entity_id,
        )
        self._connected_account_id = settings.gmail_connected_account_id
        self._entity_id = settings.gmail_entity_id

    def send_email(self, to: str, subject: str, body: str) -> dict:
        """Send an email via Gmail. Returns the sent message metadata."""
        result = self._toolset.execute_action(
            action="GMAIL_SEND_EMAIL",
            params={
                "recipient_email": to,
                "subject": subject,
                "body": body,
            },
            connected_account_id=self._connected_account_id,
            entity_id=self._entity_id,
        )
        if not result.get("successful"):
            raise RuntimeError(f"Failed to send email to {to}: {result.get('error')}")

        logger.info("Email sent to %s, subject=%s", to, subject)
        return result.get("data", {})
