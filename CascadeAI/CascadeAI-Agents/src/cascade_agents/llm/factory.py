from ..config import Settings
from .anthropic_client import AnthropicLLMClient
from .base import LLMClient
from .bedrock_client import BedrockLLMClient
from .mock_client import MockLLMClient
from .openai_client import OpenAILLMClient


def create_llm_client(settings: Settings) -> LLMClient:
    if settings.llm_provider == "mock":
        return MockLLMClient()
    elif settings.llm_provider == "anthropic":
        if not settings.anthropic_api_key:
            raise ValueError("ANTHROPIC_API_KEY is required when llm_provider=anthropic")
        return AnthropicLLMClient(
            api_key=settings.anthropic_api_key,
            model=settings.anthropic_model,
            temperature=settings.llm_temperature,
            max_tokens=settings.llm_max_tokens,
        )
    elif settings.llm_provider == "openai":
        if not settings.openai_api_key:
            raise ValueError("OPENAI_API_KEY is required when llm_provider=openai")
        return OpenAILLMClient(
            api_key=settings.openai_api_key,
            model=settings.openai_model,
            temperature=settings.llm_temperature,
            max_tokens=settings.llm_max_tokens,
        )
    elif settings.llm_provider == "bedrock":
        if not settings.bedrock_api_key:
            raise ValueError("BEDROCK_API_KEY is required when llm_provider=bedrock")
        return BedrockLLMClient(
            api_key=settings.bedrock_api_key,
            region=settings.bedrock_region,
            model=settings.bedrock_model,
            temperature=settings.llm_temperature,
            max_tokens=settings.llm_max_tokens,
        )
    else:
        raise ValueError(f"Unknown LLM provider: {settings.llm_provider}")
