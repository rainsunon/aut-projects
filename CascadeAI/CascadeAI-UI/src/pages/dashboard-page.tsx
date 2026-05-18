import { useRuns } from "@/hooks/use-runs";
import { RunCard } from "@/components/pipeline/run-card";
import { FileUploadZone } from "@/components/pipeline/file-upload-zone";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";

export default function DashboardPage() {
  const { data: runs, isLoading, error, refetch } = useRuns();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Pipeline Runs</h1>
        <p className="text-muted-foreground">Manage and monitor your AI pipeline runs</p>
      </div>

      <FileUploadZone />

      {isLoading && <LoadingSkeleton />}

      {error && (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      )}

      {runs && runs.length > 0 && (
        <>
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Recent Runs</h2>
            <div className="flex-1 h-px bg-border" />
          </div>
          <div className="flex flex-col gap-4">
            {runs.map((run) => (
              <RunCard key={run.runId} run={run} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
