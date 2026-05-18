import { useQuery } from "@tanstack/react-query";
import { getRequirements } from "@/api/pipeline";
import type { RunStatus } from "@/types/api";

const STATUSES_WITH_REQUIREMENTS: RunStatus[] = [
  "AWAITING_APPROVAL",
  "CODING",
  "PULL_REQUEST_CREATED",
  "MAILING",
  "COMPLETE",
  "FAILED",
];

export function useRequirements(runId: string, status: RunStatus) {
  return useQuery({
    queryKey: ["requirements", runId],
    queryFn: () => getRequirements(runId),
    refetchInterval: 5000,
    enabled: STATUSES_WITH_REQUIREMENTS.includes(status),
  });
}
