import logging
import threading

from .agents.coding_agent import CodingAgent
from .agents.mailing_agent import MailingAgent
from .agents.requirements_agent import RequirementsAgent
from .agents.transcript_agent import TranscriptAgent
from .config import Settings
from .drive_watcher import DriveWatcher
from .gdrive_client import GDriveClient
from .github_client import GithubClient
from .gmail_client import GmailClient
from .llm.factory import create_llm_client
from .redis_client import RedisClient


def run() -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(name)-20s %(levelname)-7s %(message)s",
    )
    logger = logging.getLogger("cascade_agents")

    # Let DriveWatcher debug logs through so we can see each poll tick
    logging.getLogger("cascade_agents.drive_watcher").setLevel(logging.DEBUG)

    settings = Settings()
    llm_client = create_llm_client(settings)
    gdrive_client = GDriveClient(settings)
    github_client = GithubClient(settings)
    gmail_client = GmailClient(settings)
    logger.info("LLM provider: %s", settings.llm_provider)

    # Each agent gets its own Redis connection because listen_stream() is blocking
    agents = [
        TranscriptAgent(RedisClient(settings), llm_client, settings, gdrive_client=gdrive_client),
        RequirementsAgent(RedisClient(settings), llm_client, settings),
        CodingAgent(RedisClient(settings), llm_client, settings, github_client=github_client),
        MailingAgent(RedisClient(settings), llm_client, settings, gmail_client=gmail_client),
    ]

    threads: list[threading.Thread] = []

    # Start the Drive watcher (produces to pipeline:start)
    watcher = DriveWatcher(gdrive_client, RedisClient(settings), settings)
    watcher_thread = threading.Thread(
        target=watcher.run,
        daemon=True,
        name="DriveWatcher",
    )
    watcher_thread.start()
    threads.append(watcher_thread)
    logger.info("Started DriveWatcher (folder=%s)", settings.gdrive_folder_id or "<entire Drive>")

    # Start pipeline agents (consume from Redis)
    for agent in agents:
        t = threading.Thread(
            target=agent.run,
            daemon=True,
            name=agent.agent_name,
        )
        t.start()
        threads.append(t)
        logger.info("Started agent: %s (stream=%s, group=%s)", agent.agent_name, agent.get_stream(), agent.get_group())

    logger.info("All agents running with Redis Streams. Press Ctrl+C to stop.")

    try:
        for t in threads:
            t.join()
    except KeyboardInterrupt:
        logger.info("Shutting down agents...")
