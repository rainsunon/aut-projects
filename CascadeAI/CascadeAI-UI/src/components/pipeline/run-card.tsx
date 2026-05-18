import { Link } from "react-router-dom";
import { Play, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "./status-badge";
import { useStartRun } from "@/hooks/use-mutations";
import type { PipelineRun, RunStatus } from "@/types/api";

function timeAgo(dateStr: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / 1000,
  );
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getLeftBorderClass(status: RunStatus): string {
  switch (status) {
    case "PENDING":
      return "border-l-2 border-l-zinc-300";
    case "TRANSCRIBING":
    case "ANALYZING":
    case "CODING":
    case "MAILING":
    case "PULL_REQUEST_CREATED":
      return "border-l-2 border-l-primary";
    case "AWAITING_APPROVAL":
      return "border-l-2 border-l-amber-400";
    case "COMPLETE":
      return "border-l-2 border-l-green-500";
    case "FAILED":
      return "border-l-2 border-l-red-500";
    default:
      return "";
  }
}

export function RunCard({ run }: { run: PipelineRun }) {
  const startRun = useStartRun();

  return (
    <Link to={`/runs/${run.runId}`}>
      <Card className={`transition-all duration-200 hover:bg-accent/50 cursor-pointer shadow-sm hover:shadow-md ring-1 ring-border hover:ring-primary/20 ${getLeftBorderClass(run.status)}`}>
        <CardContent className="flex items-center justify-between p-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm text-muted-foreground">
                {run.runId.slice(0, 8)}
              </span>
              <StatusBadge status={run.status} />
            </div>
            <span className="text-base font-medium">
              {run.pipelineName || "Untitled Pipeline Run"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">
              {timeAgo(run.createdAt)}
            </span>
            {run.status === "PENDING" && (
              <Button
                variant="outline"
                size="sm"
                disabled={startRun.isPending}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  startRun.mutate(run.runId);
                }}
              >
                <Play className="mr-1 h-3.5 w-3.5" />
                {startRun.isPending ? "Starting..." : "Start"}
              </Button>
            )}
            <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
