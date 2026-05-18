export type RunStatus =
  | "PENDING"
  | "TRANSCRIBING"
  | "ANALYZING"
  | "AWAITING_APPROVAL"
  | "CODING"
  | "PULL_REQUEST_CREATED"
  | "MAILING"
  | "COMPLETE"
  | "FAILED";

export type Priority = "LOW" | "MEDIUM" | "HIGH";

export interface PipelineRun {
  runId: string;
  pipelineName: string | null;
  status: RunStatus;
  transcript: {
    transcriptFileId: string;
    transcriptFileName: string;
  };
  meetingDate: string | null;
  errorMessage: string | null;
  pullRequestUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Requirement {
  id: string;
  runId?: string;
  title: string;
  description: string;
  priority: Priority;
  acceptanceCriteria: string[];
  rawSpec: string;
  createdAt: string;
}

export interface CreateRunRequest {
  transcriptFileId: string;
  transcriptFileName: string;
}

export interface ApprovalRequest {
  reviewerEmail: string;
  notes?: string;
  repoFullName?: string;
}

export interface UploadResponse {
  runId: string;
}

export interface UpdateRequirementRequest {
  title: string;
  description: string;
  priority: Priority;
  acceptanceCriteria: string[];
}
