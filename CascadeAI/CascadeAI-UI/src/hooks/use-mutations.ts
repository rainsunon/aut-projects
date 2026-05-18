import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createRun,
  approveRun,
  rejectRun,
  verifyPr,
  rejectPr,
  startRun,
  updateRequirement,
  uploadTranscript,
} from "@/api/pipeline";
import type {
  CreateRunRequest,
  ApprovalRequest,
  UpdateRequirementRequest,
} from "@/types/api";

export function useCreateRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: CreateRunRequest) => createRun(req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["runs"] });
    },
  });
}

export function useApproveRun(runId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: ApprovalRequest) => approveRun(runId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["runs"] });
      queryClient.invalidateQueries({ queryKey: ["run", runId] });
    },
  });
}

export function useRejectRun(runId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: ApprovalRequest) => rejectRun(runId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["runs"] });
      queryClient.invalidateQueries({ queryKey: ["run", runId] });
    },
  });
}

export function useVerifyPr(runId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: ApprovalRequest) => verifyPr(runId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["runs"] });
      queryClient.invalidateQueries({ queryKey: ["run", runId] });
    },
  });
}

export function useRejectPr(runId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: ApprovalRequest) => rejectPr(runId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["runs"] });
      queryClient.invalidateQueries({ queryKey: ["run", runId] });
    },
  });
}

export function useStartRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (runId: string) => startRun(runId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["runs"] });
    },
  });
}

export function useUploadTranscript() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => uploadTranscript(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["runs"] });
    },
  });
}

export function useUpdateRequirement(runId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      requirementId,
      ...req
    }: UpdateRequirementRequest & { requirementId: string }) =>
      updateRequirement(runId, requirementId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requirements", runId] });
    },
  });
}
