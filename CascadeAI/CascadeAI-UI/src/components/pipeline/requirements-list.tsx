import { RequirementCard } from "./requirement-card";
import type { Requirement, RunStatus } from "@/types/api";

export function RequirementsList({
  requirements,
  runId,
  runStatus,
}: {
  requirements: Requirement[];
  runId: string;
  runStatus: RunStatus;
}) {
  if (requirements.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-4">
        No requirements extracted yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium uppercase text-muted-foreground">
        Requirements ({requirements.length})
      </h3>
      {requirements.map((req) => (
        <RequirementCard key={req.id} requirement={req} runId={runId} runStatus={runStatus} />
      ))}
    </div>
  );
}
