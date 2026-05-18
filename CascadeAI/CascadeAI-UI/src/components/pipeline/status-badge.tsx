import { Badge } from "@/components/ui/badge";
import type { RunStatus } from "@/types/api";

const STATUS_CONFIG: Record<
  RunStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "Pending",
    className: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  },
  TRANSCRIBING: {
    label: "Transcribing",
    className: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  ANALYZING: {
    label: "Analyzing",
    className:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300",
  },
  AWAITING_APPROVAL: {
    label: "Awaiting Approval",
    className:
      "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  },
  CODING: {
    label: "Coding",
    className:
      "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  },
  MAILING: {
    label: "Mailing",
    className: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300",
  },
  PULL_REQUEST_CREATED: {
    label: "Pull Request",
    className:
      "bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300",
  },
  COMPLETE: {
    label: "Complete",
    className:
      "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  FAILED: {
    label: "Failed",
    className: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  },
};

export function StatusBadge({ status }: { status: RunStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <Badge variant="secondary" className={`${config.className} gap-1.5 items-center`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </Badge>
  );
}
