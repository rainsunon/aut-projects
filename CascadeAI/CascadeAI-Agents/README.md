# CascadeAI-Agents

AI-powered agent pipeline that transforms meeting transcripts into implemented software features. It watches a Google Drive folder for new uploads and automatically processes them through a multi-stage pipeline — extracting requirements, generating code, creating pull requests, and sending notification emails.

## Architecture

```
Google Drive upload
       │
       ▼
 ┌─────────────┐     ┌──────────────────┐     ┌───────────────────┐
 │ DriveWatcher │────▶│ TranscriptAgent  │────▶│ RequirementsAgent │
 └─────────────┘     └──────────────────┘     └───────────────────┘
                                                        │
                                              (external approval)
                                                        │
                                                        ▼
                      ┌──────────────┐        ┌─────────────────┐
                      │ MailingAgent │◀───────│   CodingAgent   │
                      └──────────────┘        └─────────────────┘
                              │
                              ▼
                        Email sent ✓
```

Agents communicate via **Redis Streams**. Each agent runs in its own thread and listens on a dedicated channel. An external orchestrator (Java/Spring) coordinates approval gates between stages.

## Pipeline Stages

| Stage | Agent | Consumes | Produces | Description |
|-------|-------|----------|----------|-------------|
| 1 | **DriveWatcher** | Google Drive poll | `pipeline:start` | Detects new file uploads and kicks off the pipeline |
| 2 | **TranscriptAgent** | `pipeline:transcript:start` | `pipeline:transcript:done` | Downloads the file, cleans and structures the transcript via LLM |
| 3 | **RequirementsAgent** | `pipeline:transcript:done` | `pipeline:requirements:done` | Extracts a requirements spec (title, description, priority, acceptance criteria) |
| — | *Approval gate* | — | `pipeline:coding:approved` | External review of requirements before code generation |
| 4 | **CodingAgent** | `pipeline:coding:approved` | `pipeline:pr:created` | Identifies affected files, generates code changes, creates a GitHub PR |
| — | *Approval gate* | — | `pipeline:pr:approved` | External review of the pull request |
| 5 | **MailingAgent** | `pipeline:pr:approved` | `pipeline:complete` | Composes and sends a notification email to the senior engineer |

## External Integrations

All external service calls go through [Composio](https://composio.dev/):

- **Google Drive** — file discovery and download
- **GitHub** — repo tree traversal, branch creation, file commits, PR creation
- **Gmail** — sending notification emails

LLM providers (switchable via config):
- **Amazon Bedrock** (default) — Claude on AWS
- **Anthropic** — direct Claude API
- **OpenAI** — GPT-4o
- **Mock** — hardcoded responses for testing

## Project Structure

```
src/cascade_agents/
├── runner.py              # Entry point — starts all threads
├── config.py              # Pydantic Settings (loads from .env)
├── drive_watcher.py       # Google Drive poller
├── redis_client.py        # Redis Streams wrapper
├── gdrive_client.py       # Google Drive integration (Composio)
├── github_client.py       # GitHub integration (Composio)
├── gmail_client.py        # Gmail integration (Composio)
├── agents/
│   ├── base_agent.py      # Abstract base with shared utilities
│   ├── transcript_agent.py
│   ├── requirements_agent.py
│   ├── coding_agent.py
│   └── mailing_agent.py
├── llm/
│   ├── base.py            # LLMClient abstract class
│   ├── factory.py         # Provider selection
│   ├── anthropic_client.py
│   ├── openai_client.py
│   ├── bedrock_client.py
│   └── mock_client.py
└── models/
    └── messages.py        # Pydantic models (camelCase for Java DTO compat)
```

## Setup

### Prerequisites

- Python 3.11+
- Redis server
- Composio account with connected Google Drive, GitHub, and Gmail accounts

### Install

```bash
pip install -e .
```

### Configure

Copy `.env.example` (or create `.env`) with the required variables:

```env
# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# LLM provider: anthropic | openai | bedrock | mock
LLM_PROVIDER=bedrock

# API keys (set the one matching your provider)
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
BEDROCK_API_KEY=

# Composio
COMPOSIO_API_KEY=

# Google Drive
COMPOSIO_CONNECTED_ACCOUNT_ID=
GDRIVE_FOLDER_ID=
GDRIVE_POLL_INTERVAL_SECONDS=10

# GitHub
GITHUB_CONNECTED_ACCOUNT_ID=
GITHUB_ENTITY_ID=
GITHUB_DEFAULT_REPO=owner/repo

# Gmail
GMAIL_CONNECTED_ACCOUNT_ID=
GMAIL_ENTITY_ID=
```

### Run

```bash
cascade-agents
```

Or directly:

```bash
python -m cascade_agents
```

### Docker

```bash
docker build -t cascade-agents .
docker run --env-file .env cascade-agents
```

## Development

```bash
pip install -e ".[dev]"

# Run tests
pytest

# Lint
ruff check .

# Format
ruff format .
```

To test without external services, set `LLM_PROVIDER=mock` — the mock client returns realistic hardcoded responses for all agent stages.

## License

See [LICENSE](LICENSE).

## Related Repositories

CascadeAI is a multi-repo project. See the other components:

- [**CascadeAI-Orchestrator**](https://github.com/sachin-gupta99/CascadeAI-Orchestrator) — Spring Boot orchestrator — coordinates AI agents via Redis Streams with human-in-the-loop approval gates and a REST API
- [**CascadeAI-UI**](https://github.com/sachin-gupta99/CascadeAI-UI) — React/TypeScript web interface — upload transcripts, monitor pipeline progress, review requirements, and approve PRs
