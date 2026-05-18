from ..models.messages import (
    CodingApprovedMessage,
    PrCreatedMessage,
)
from .base_agent import BaseAgent

# Step 1: Identify which files to change based on repo structure
PLAN_SYSTEM_PROMPT = """\
You are a senior software engineer. Given a requirement specification and the full \
file tree of a repository, identify exactly which files need to be created or modified \
to implement the requirement.

Return a JSON object with exactly these fields:
- "filesToChange": array of file paths (strings) that need to be modified or created
- "reasoning": a brief explanation of why each file was chosen (string)

Return ONLY valid JSON, no markdown fences or extra text."""

# Step 2: Generate the actual code changes
CODE_SYSTEM_PROMPT = """\
You are a senior software engineer. Given a requirement specification and the existing \
source code of the affected files, generate the code changes needed to implement it.

Return a JSON object with exactly these fields:
- "branchName": a git branch name for this change (string, e.g., "feature/add-user-auth")
- "diffSummary": a concise summary of the code changes made (string)
- "prTitle": a short pull request title (string)
- "prBody": a markdown description for the pull request (string)
- "filesChanged": array of objects with "path" (string) and "content" (string, the FULL updated file content) for each file modified

Return ONLY valid JSON, no markdown fences or extra text."""


class CodingAgent(BaseAgent):
    agent_name = "CodingAgent"

    def get_stream(self) -> str:
        return self.settings.channel_coding_approved

    def get_group(self) -> str:
        return "coding-agent"

    def handle_message(self, raw_data: str) -> None:
        msg = CodingApprovedMessage.model_validate_json(raw_data)
        self.logger.info("Generating code for run=%s", msg.runId)

        spec = msg.requirementsSpec
        repo = msg.repoFullName or self.settings.github_default_repo

        # ── 1. Get repo file tree and identify affected files ───────
        affected_files = self._identify_affected_files(repo, spec)
        self.logger.info("Identified %d files to change: %s", len(affected_files), affected_files)

        # ── 2. Fetch existing file contents for LLM context ─────────
        existing_code = self._fetch_existing_files(repo, affected_files)

        # ── 3. Ask LLM to generate code changes ────────────────────
        llm_response = self.llm.complete(
            system_prompt=CODE_SYSTEM_PROMPT,
            user_message=self._build_code_message(spec, existing_code),
            max_tokens=16384,
        )

        result = self.parse_llm_json(llm_response)
        branch_name = result.get("branchName", "feature/cascade-change")
        diff_summary = result.get("diffSummary", "Automated code changes")
        pr_title = result.get("prTitle", spec.get("title", "CascadeAI change"))
        pr_body = result.get("prBody", diff_summary)
        files_changed = result.get("filesChanged", [])

        # ── 4. Create branch, commit files, raise PR ────────────────
        pr_url, pr_number = self._create_pr(repo, branch_name, pr_title, pr_body, files_changed)

        # ── 5. Publish PrCreatedMessage ──────────────────────────────
        pr_msg = PrCreatedMessage(
            runId=msg.runId,
            prUrl=pr_url,
            prNumber=pr_number,
            branchName=branch_name,
            repoFullName=repo,
            diffSummary=diff_summary,
        )

        self.redis.publish(self.settings.channel_pr_created, pr_msg)
        self.logger.info("PR #%s created for run=%s: %s", pr_number, msg.runId, pr_url)

    # ------------------------------------------------------------------
    # Step 1: Identify affected files
    # ------------------------------------------------------------------

    def _identify_affected_files(self, repo: str, spec: dict) -> list[str]:
        """Use the repo tree + LLM to determine which files to change."""
        if not self.github:
            self.logger.warning("No GithubClient — cannot identify affected files")
            return []

        repo_tree = self.github.get_repo_tree(repo)
        self.logger.info("Repo tree has %d files", len(repo_tree))

        llm_response = self.llm.complete(
            system_prompt=PLAN_SYSTEM_PROMPT,
            user_message=(
                f"Requirement:\n"
                f"Title: {spec.get('title', 'N/A')}\n"
                f"Description: {spec.get('description', 'N/A')}\n"
                f"Acceptance Criteria:\n"
                + "\n".join(f"- {c}" for c in spec.get("acceptanceCriteria", []))
                + f"\n\n--- REPOSITORY FILE TREE ---\n"
                + "\n".join(repo_tree)
                + "\n--- END FILE TREE ---"
            ),
        )

        result = self.parse_llm_json(llm_response)
        return result.get("filesToChange", [])

    # ------------------------------------------------------------------
    # Step 2 helpers
    # ------------------------------------------------------------------

    def _fetch_existing_files(self, repo: str, paths: list[str]) -> dict[str, str]:
        """Fetch current file contents from GitHub for LLM context."""
        if not self.github:
            self.logger.warning("No GithubClient — skipping file fetch")
            return {}

        existing: dict[str, str] = {}
        for path in paths:
            content = self.github.get_file_content(repo, path)
            if content is not None:
                existing[path] = content
                self.logger.info("Fetched %s (%d chars)", path, len(content))
            else:
                self.logger.info("File %s does not exist yet (new file)", path)
        return existing

    def _build_code_message(self, spec: dict, existing_code: dict[str, str]) -> str:
        """Compose the LLM user message with requirement + existing code."""
        parts = [
            "Implement the following requirement:\n",
            f"Title: {spec.get('title', 'N/A')}",
            f"Description: {spec.get('description', 'N/A')}",
            f"Priority: {spec.get('priority', 'MEDIUM')}",
            f"Affected Files: {', '.join(existing_code.keys())}",
            "Acceptance Criteria:",
            *[f"- {c}" for c in spec.get("acceptanceCriteria", [])],
        ]

        if existing_code:
            parts.append("\n--- EXISTING SOURCE CODE ---")
            for path, content in existing_code.items():
                parts.append(f"\n### {path}\n```\n{content}\n```")
            parts.append("--- END EXISTING CODE ---")
        else:
            parts.append("\nNote: All affected files are new — create them from scratch.")

        return "\n".join(parts)

    # ------------------------------------------------------------------
    # Step 3: Create PR
    # ------------------------------------------------------------------

    def _create_pr(
        self, repo: str, branch_name: str, pr_title: str, pr_body: str, files_changed: list[dict],
    ) -> tuple[str, int]:
        """Create branch, commit files, and raise PR. Returns (pr_url, pr_number)."""
        if not self.github:
            self.logger.warning("No GithubClient — returning mock PR")
            return f"https://github.com/{repo}/pull/0", 0

        # Create feature branch from default branch
        self.github.create_branch(repo, branch_name)

        # Commit each changed file
        for f in files_changed:
            path = f.get("path", "")
            content = f.get("content", "")
            if not path:
                continue
            self.github.create_or_update_file(
                repo=repo,
                path=path,
                content=content,
                message=f"feat: update {path}",
                branch=branch_name,
            )

        # Raise pull request
        pr = self.github.create_pull_request(
            repo=repo,
            title=pr_title,
            body=pr_body,
            head=branch_name,
        )

        return pr["html_url"], pr["number"]
