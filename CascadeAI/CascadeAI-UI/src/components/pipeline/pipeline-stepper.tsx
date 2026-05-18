import { cn } from "@/lib/utils";
import type { RunStatus } from "@/types/api";

const STAGES: RunStatus[] = [
  "PENDING",
  "TRANSCRIBING",
  "ANALYZING",
  "AWAITING_APPROVAL",
  "CODING",
  "PULL_REQUEST_CREATED",
  "MAILING",
  "COMPLETE",
];

const STAGE_LABELS: Record<string, string> = {
  PENDING: "Pending",
  TRANSCRIBING: "Transcribing",
  ANALYZING: "Analyzing",
  AWAITING_APPROVAL: "Approval",
  CODING: "Coding",
  PULL_REQUEST_CREATED: "Pull Request",
  MAILING: "Mailing",
  COMPLETE: "Complete",
};

function getStageIndex(status: RunStatus): number {
  if (status === "FAILED") return -1;
  return STAGES.indexOf(status);
}

export function PipelineStepper({ status }: { status: RunStatus }) {
  const currentIndex = getStageIndex(status);
  const isFailed = status === "FAILED";

  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="flex items-center gap-1 overflow-x-auto">
        {STAGES.map((stage, i) => {
          const isPast = !isFailed && i < currentIndex;
          const isCurrent = !isFailed && i === currentIndex;
          const isLast = i === STAGES.length - 1;

          return (
            <div key={stage} className="flex items-center">
              <div className="flex flex-col items-center gap-2">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-medium transition-colors",
                    isPast &&
                      "border-green-500 bg-green-500 text-white ring-2 ring-green-500/10",
                    isCurrent &&
                      "border-primary bg-primary text-primary-foreground ring-4 ring-primary/15",
                    !isPast &&
                      !isCurrent &&
                      "border-muted-foreground/30 text-muted-foreground/50",
                    isFailed &&
                      isCurrent &&
                      "border-red-500 bg-red-500 text-white ring-4 ring-red-500/15",
                  )}
                >
                  {isPast ? (
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </div>
                <span
                  className={cn(
                    "text-xs whitespace-nowrap",
                    isCurrent
                      ? "font-medium text-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {STAGE_LABELS[stage]}
                </span>
              </div>
              {!isLast && (
                <div
                  className={cn(
                    "mx-1.5 h-0.5 w-10 rounded-full",
                    isPast ? "bg-green-500" : "bg-muted-foreground/20",
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
