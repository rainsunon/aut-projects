import { Link, useParams } from "react-router-dom";
import { ArrowLeft, XCircle, Loader2, CheckCircle2, GitPullRequest, ExternalLink } from "lucide-react";
import { useRun } from "@/hooks/use-runs";
import { useRequirements } from "@/hooks/use-requirements";
import { StatusBadge } from "@/components/pipeline/status-badge";
import { PipelineStepper } from "@/components/pipeline/pipeline-stepper";
import { RequirementsList } from "@/components/pipeline/requirements-list";
import { ApprovalActions } from "@/components/pipeline/approval-actions";
import { PrActions } from "@/components/pipeline/pr-actions";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";

export default function RunDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: run, isLoading, error } = useRun(id!);
  const { data: requirements } = useRequirements(
    id!,
    run?.status ?? "PENDING",
  );

  if (isLoading) return <LoadingSkeleton count={1} />;
  if (error) return <ErrorState message={error.message} />;
  if (!run) return <ErrorState message="Run not found" />;

  return (
    <div className="space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground hover:gap-2.5 transition-all"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Dashboard
      </Link>

      <div className="rounded-xl border bg-card p-6 shadow-sm space-y-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">
            {run.transcript.transcriptFileName || "Untitled Pipeline Run"}
          </h1>
          <StatusBadge status={run.status} />
        </div>
        <p className="text-sm text-muted-foreground">
          <code className="rounded bg-muted px-2 py-0.5 text-xs font-mono">
            {run.runId}
          </code>
        </p>
        <p className="text-xs text-muted-foreground">
          Created {new Date(run.createdAt).toLocaleString()}
          {run.updatedAt !== run.createdAt &&
            ` | Updated ${new Date(run.updatedAt).toLocaleString()}`}
        </p>
      </div>

      <PipelineStepper status={run.status} />

      {run.status === "FAILED" && run.errorMessage && (
        <div className="flex items-start gap-4 rounded-xl border border-destructive/30 bg-destructive/5 p-5">
          <XCircle className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
          <div>
            <h3 className="text-sm font-medium text-destructive">
              Pipeline Failed
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {run.errorMessage}
            </p>
          </div>
        </div>
      )}

      {requirements && requirements.length > 0 && (
        <RequirementsList requirements={requirements} runId={run.runId} runStatus={run.status} />
      )}

      {run.status === "AWAITING_APPROVAL" && (
        <ApprovalActions runId={run.runId} />
      )}

      {run.status === "PULL_REQUEST_CREATED" && (
        <PrActions runId={run.runId} pullRequestUrl={run.pullRequestUrl} />
      )}

      {run.pullRequestUrl && run.status !== "PULL_REQUEST_CREATED" && (
        <div className="space-y-3 rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="flex items-center gap-2 text-sm font-medium uppercase text-muted-foreground">
            <GitPullRequest className="h-4 w-4 text-teal-500" />
            Pull Request
          </h3>
          <a
            href={run.pullRequestUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border bg-muted/50 px-4 py-2.5 text-sm font-medium text-primary hover:bg-muted transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            {run.pullRequestUrl}
          </a>
        </div>
      )}

      {(run.status === "CODING" || run.status === "MAILING") && (
        <div className="flex items-center justify-center gap-3 rounded-xl border bg-card p-5 shadow-sm text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
          <span className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-500" />
            </span>
            {run.status === "CODING"
              ? "Code generation in progress..."
              : "Sending email to senior engineer..."}
          </span>
        </div>
      )}

      {run.status === "COMPLETE" && (
        <div className="flex items-start gap-4 rounded-xl border border-green-200 bg-green-50 p-5 dark:border-green-800 dark:bg-green-950">
          <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 shrink-0" />
          <div>
            <h3 className="text-sm font-medium text-green-700 dark:text-green-300">
              Pipeline Complete
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              The pipeline has finished successfully.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
