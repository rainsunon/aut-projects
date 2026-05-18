"""Pydantic models matching the orchestrator's Java DTOs.

All field names use camelCase to match Jackson serialization.
"""

from uuid import UUID

from pydantic import BaseModel


# --- Inbound: orchestrator -> agents ---


class PipelineStartMessage(BaseModel):
    runId: UUID
    transcriptFileId: str
    transcriptFileName: str

class TranscriptStartMessage(BaseModel):
    runId: UUID
    transcriptFileId: str
    transcriptFileName: str

class CodingApprovedMessage(BaseModel):
    runId: UUID
    requirementId: UUID
    requirementsSpec: dict
    repoFullName: str | None = None


# --- Outbound: agents -> orchestrator ---


class TranscriptDoneMessage(BaseModel):
    runId: UUID
    transcript: str
    speakerMap: dict
    actionItems: list[str]


class RequirementsSpec(BaseModel):
    title: str
    description: str
    priority: str  # LOW, MEDIUM, HIGH
    acceptanceCriteria: list[str]


class RequirementsDoneMessage(BaseModel):
    runId: UUID
    requirementsSpec: RequirementsSpec


class PrCreatedMessage(BaseModel):
    runId: UUID
    prUrl: str
    prNumber: int
    branchName: str
    repoFullName: str
    diffSummary: str


class PrApprovedMessage(BaseModel):
    runId: UUID
    prUrl: str | None = None
    reviewerEmail: str
    notes: str | None = None
    seniorEngineerEmail: str


class PipelineCompleteMessage(BaseModel):
    runId: UUID
    emailSent: bool
    recipientEmail: str


class PipelineFailedMessage(BaseModel):
    runId: UUID
    agent: str
    error: str
