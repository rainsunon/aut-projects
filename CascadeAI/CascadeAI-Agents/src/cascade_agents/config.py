from typing import Literal

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Redis
    redis_host: str = "localhost"
    redis_port: int = 6379
    redis_db: int = 0

    # LLM Provider
    llm_provider: Literal["anthropic", "openai", "bedrock", "mock"] = "bedrock"

    # API Keys
    anthropic_api_key: str = ""
    openai_api_key: str = ""
    bedrock_api_key: str = ""

    # Model names
    anthropic_model: str = "claude-sonnet-4-20250514"
    openai_model: str = "gpt-4o"
    bedrock_model: str = "us.anthropic.claude-opus-4-6-v1"
    bedrock_region: str = "us-east-1"

    # LLM parameters
    llm_temperature: float = 0.3
    llm_max_tokens: int = 4096

    #Github config
    github_connected_account_id: str = ""  # GitHub connected account from Composio
    github_entity_id: str = ""  # Composio entity ID (clientUniqueUserId)
    github_default_repo: str = ""  # Repo to create PRs in, in the form "owner/repo"

    # Gmail config
    gmail_connected_account_id: str = ""  # Gmail connected account from Composio
    gmail_entity_id: str = ""  # Composio entity ID

    # Composio / Google Drive
    composio_api_key: str = ""
    composio_connected_account_id: str = ""  # GDrive connected account from Composio
    gdrive_folder_id: str = ""  # Folder to watch; empty = watch entire Drive
    gdrive_poll_interval_seconds: int = 10

    # Redis channel names (match orchestrator's application.yaml)
    channel_start: str = "pipeline:start"
    channel_transcript_start: str = "pipeline:transcript:start"
    channel_transcript_done: str = "pipeline:transcript:done"
    channel_requirements_done: str = "pipeline:requirements:done"
    channel_coding_approved: str = "pipeline:coding:approved"
    channel_pr_created: str = "pipeline:pr:created"
    channel_pr_approved: str = "pipeline:pr:approved"
    channel_complete: str = "pipeline:complete"
    channel_failed: str = "pipeline:failed"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}
