import logging

import openai

from .base import LLMClient

logger = logging.getLogger(__name__)


class OpenAILLMClient(LLMClient):
    def __init__(
        self,
        api_key: str,
        model: str,
        temperature: float = 0.3,
        max_tokens: int = 4096,
    ) -> None:
        self._client = openai.OpenAI(api_key=api_key)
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

        logger.debug("Calling OpenAI model=%s", self._model)
        response = self._client.chat.completions.create(
            model=self._model,
            max_tokens=tokens,
            temperature=temp,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
            ],
        )
        text = response.choices[0].message.content or ""
        logger.debug("OpenAI response length=%d", len(text))
        return text
