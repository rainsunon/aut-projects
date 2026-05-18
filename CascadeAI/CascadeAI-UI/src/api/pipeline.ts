import { get, post, postFormData, put } from "./client";
import type {
  PipelineRun,
  Requirement,
  CreateRunRequest,
  ApprovalRequest,
  UploadResponse,
  UpdateRequirementRequest,
} from "@/types/api";

export function getRuns(): Promise<PipelineRun[]> {
  return get<PipelineRun[]>("/runs");
}

export function getRun(id: string): Promise<PipelineRun> {
  return get<PipelineRun>(`/runs/${id}`);
}

export function createRun(req: CreateRunRequest): Promise<PipelineRun> {
  return post<PipelineRun>("/runs", req);
}

export function getRequirements(runId: string): Promise<Requirement[]> {
  return get<Requirement[]>(`/runs/${runId}/requirements`);
}

export function approveRun(
  runId: string,
  req: ApprovalRequest,
): Promise<void> {
  return post<void>(`/runs/${runId}/requirements/approve`, req);
}

export function rejectRun(runId: string, req: ApprovalRequest): Promise<void> {
  return post<void>(`/runs/${runId}/requirements/reject`, req);
}

export function verifyPr(runId: string, req: ApprovalRequest): Promise<void> {
  return post<void>(`/runs/${runId}/pr/verify`, req);
}

export function rejectPr(runId: string, req: ApprovalRequest): Promise<void> {
  return post<void>(`/runs/${runId}/pr/reject`, req);
}

export function startRun(runId: string): Promise<PipelineRun> {
  return post<PipelineRun>("/start", { runId });
}

export function uploadTranscript(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);
  return postFormData<UploadResponse>("/upload", formData);
}

export function updateRequirement(
  runId: string,
  requirementId: string,
  req: UpdateRequirementRequest,
): Promise<Requirement> {
  return put<Requirement>(`/runs/${runId}/requirements/${requirementId}`, req);
}
