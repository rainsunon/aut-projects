"""GitHub client powered by Composio SDK.

Exposes operations used by the coding agent to create branches,
commit file changes, and raise pull requests.
"""

import base64
import logging

from composio import ComposioToolSet

from .config import Settings

logger = logging.getLogger(__name__)


class GithubClient:
    def __init__(self, settings: Settings) -> None:
        self._toolset = ComposioToolSet(
            api_key=settings.composio_api_key,
            entity_id=settings.github_entity_id,
        )
        self._connected_account_id = settings.github_connected_account_id
        self._entity_id = settings.github_entity_id
        self._default_repo = settings.github_default_repo

    # ------------------------------------------------------------------
    # Repository info
    # ------------------------------------------------------------------

    def get_default_branch(self, repo: str) -> str:
        """Return the default branch name (e.g. 'main') and its latest SHA."""
        owner, repo_name = self._split_repo(repo)
        result = self._toolset.execute_action(
            action="GITHUB_GET_A_REPOSITORY",
            params={"owner": owner, "repo": repo_name},
            connected_account_id=self._connected_account_id,
            entity_id=self._entity_id,
        )
        if not result.get("successful"):
            raise RuntimeError(f"Failed to get repo {repo}: {result.get('error')}")

        return result["data"].get("default_branch", "main")

    def get_repo_tree(self, repo: str, branch: str | None = None) -> list[str]:
        """Return a list of all file paths in the repo tree."""
        owner, repo_name = self._split_repo(repo)

        if not branch:
            branch = self.get_default_branch(repo)

        sha = self.get_branch_sha(repo, branch)

        result = self._toolset.execute_action(
            action="GITHUB_GET_A_TREE",
            params={
                "owner": owner,
                "repo": repo_name,
                "tree_sha": sha,
                "recursive": "1",
            },
            connected_account_id=self._connected_account_id,
            entity_id=self._entity_id,
        )
        if not result.get("successful"):
            raise RuntimeError(f"Failed to get repo tree: {result.get('error')}")

        tree = result.get("data", {}).get("tree", [])
        return [item["path"] for item in tree if item.get("type") == "blob"]

    # ------------------------------------------------------------------
    # Branch operations
    # ------------------------------------------------------------------

    def get_branch_sha(self, repo: str, branch: str) -> str:
        """Get the latest commit SHA for a branch."""
        owner, repo_name = self._split_repo(repo)
        result = self._toolset.execute_action(
            action="GITHUB_GET_A_BRANCH",
            params={"owner": owner, "repo": repo_name, "branch": branch},
            connected_account_id=self._connected_account_id,
            entity_id=self._entity_id,
        )
        if not result.get("successful"):
            raise RuntimeError(f"Failed to get branch {branch}: {result.get('error')}")

        return result["data"]["commit"]["sha"]

    def create_branch(self, repo: str, branch_name: str, from_branch: str | None = None) -> str:
        """Create a new branch from the given base branch. Returns the new branch SHA."""
        owner, repo_name = self._split_repo(repo)

        if not from_branch:
            from_branch = self.get_default_branch(repo)

        base_sha = self.get_branch_sha(repo, from_branch)

        result = self._toolset.execute_action(
            action="GITHUB_CREATE_A_REFERENCE",
            params={
                "owner": owner,
                "repo": repo_name,
                "ref": f"refs/heads/{branch_name}",
                "sha": base_sha,
            },
            connected_account_id=self._connected_account_id,
            entity_id=self._entity_id,
        )
        if not result.get("successful"):
            raise RuntimeError(f"Failed to create branch {branch_name}: {result.get('error')}")

        logger.info("Created branch %s from %s (sha=%s)", branch_name, from_branch, base_sha)
        return base_sha

    # ------------------------------------------------------------------
    # File operations
    # ------------------------------------------------------------------

    def get_file_content(self, repo: str, path: str, branch: str | None = None) -> str | None:
        """Get file content from the repo. Returns None if file doesn't exist."""
        owner, repo_name = self._split_repo(repo)
        params: dict = {"owner": owner, "repo": repo_name, "path": path}
        if branch:
            params["ref"] = branch

        result = self._toolset.execute_action(
            action="GITHUB_GET_REPOSITORY_CONTENT",
            params=params,
            connected_account_id=self._connected_account_id,
            entity_id=self._entity_id,
        )
        if not result.get("successful"):
            logger.debug("File %s not found or error: %s", path, result.get("error"))
            return None

        data = result.get("data", {})
        content = data.get("content", "")
        encoding = data.get("encoding", "")

        if encoding == "base64" and content:
            return base64.b64decode(content).decode("utf-8", errors="replace")
        return content

    def get_file_sha(self, repo: str, path: str, branch: str) -> str | None:
        """Get the SHA of an existing file (needed for updates). Returns None if not found."""
        owner, repo_name = self._split_repo(repo)
        result = self._toolset.execute_action(
            action="GITHUB_GET_REPOSITORY_CONTENT",
            params={"owner": owner, "repo": repo_name, "path": path, "ref": branch},
            connected_account_id=self._connected_account_id,
            entity_id=self._entity_id,
        )
        if not result.get("successful"):
            return None

        return result.get("data", {}).get("sha")

    def create_or_update_file(
        self, repo: str, path: str, content: str, message: str, branch: str,
    ) -> None:
        """Create or update a file on the given branch."""
        owner, repo_name = self._split_repo(repo)
        encoded_content = base64.b64encode(content.encode("utf-8")).decode("ascii")

        params: dict = {
            "owner": owner,
            "repo": repo_name,
            "path": path,
            "message": message,
            "content": encoded_content,
            "branch": branch,
        }

        # If the file already exists, we need its SHA for an update
        file_sha = self.get_file_sha(repo, path, branch)
        if file_sha:
            params["sha"] = file_sha

        result = self._toolset.execute_action(
            action="GITHUB_CREATE_OR_UPDATE_FILE_CONTENTS",
            params=params,
            connected_account_id=self._connected_account_id,
            entity_id=self._entity_id,
        )
        if not result.get("successful"):
            raise RuntimeError(f"Failed to create/update {path}: {result.get('error')}")

        logger.info("Committed %s to branch %s", path, branch)

    # ------------------------------------------------------------------
    # Pull request
    # ------------------------------------------------------------------

    def create_pull_request(
        self, repo: str, title: str, body: str, head: str, base: str | None = None,
    ) -> dict:
        """Create a pull request. Returns dict with 'html_url' and 'number'."""
        owner, repo_name = self._split_repo(repo)

        if not base:
            base = self.get_default_branch(repo)

        result = self._toolset.execute_action(
            action="GITHUB_CREATE_A_PULL_REQUEST",
            params={
                "owner": owner,
                "repo": repo_name,
                "title": title,
                "body": body,
                "head": head,
                "base": base,
            },
            connected_account_id=self._connected_account_id,
            entity_id=self._entity_id,
        )
        if not result.get("successful"):
            raise RuntimeError(f"Failed to create PR: {result.get('error')}")

        data = result.get("data", {})
        pr_url = data.get("html_url", "")
        pr_number = data.get("number", 0)
        logger.info("Created PR #%s: %s", pr_number, pr_url)

        return {"html_url": pr_url, "number": pr_number}

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    def _split_repo(self, repo: str) -> tuple[str, str]:
        """Split 'owner/repo' into (owner, repo). Falls back to default_repo."""
        target = repo or self._default_repo
        if "/" in target:
            owner, name = target.split("/", 1)
            return owner, name
        raise ValueError(
            f"Repo must be in 'owner/repo' format, got: '{target}'. "
            f"Update github_default_repo in config."
        )
