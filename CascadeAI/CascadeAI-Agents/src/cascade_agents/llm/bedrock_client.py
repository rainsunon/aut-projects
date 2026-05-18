import json
import logging

import requests

from .base import LLMClient

logger = logging.getLogger(__name__)

BEDROCK_INVOKE_URL = (
    "https://bedrock-runtime.{region}.amazonaws.com/model/{model_id}/invoke"
)


class BedrockLLMClient(LLMClient):
    """LLM client that calls Claude on Amazon Bedrock using a Bedrock API key."""

    def __init__(
        self,
        api_key: str,
        region: str,
        model: str,
        temperature: float = 0.3,
        max_tokens: int = 4096,
    ) -> None:
        self._api_key = api_key
        self._region = region
        self._model = model
        self._default_temperature = temperature
        self._default_max_tokens = max_tokens

    def complete(
        self,
        system_prompt: str,
        user_message: str,
        temperature: float | None = None,
        max_tokens: int | None = None,
    ) -> str:
        temp = temperature if temperature is not None else self._default_temperature
        tokens = max_tokens if max_tokens is not None else self._default_max_tokens

        url = BEDROCK_INVOKE_URL.format(region=self._region, model_id=self._model)

        body = {
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": tokens,
            "temperature": temp,
            "system": system_prompt,
            "messages": [{"role": "user", "content": user_message}],
        }

        logger.debug("Calling Bedrock model=%s region=%s", self._model, self._region)

        resp = requests.post(
            url,
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self._api_key}",
            },
            json=body,
            timeout=120,
        )

        if resp.status_code != 200:
            raise RuntimeError(
                f"Bedrock API error {resp.status_code}: {resp.text}"
            )

        result = resp.json()
        text = result["content"][0]["text"]
        logger.debug("Bedrock response length=%d", len(text))
        return text
