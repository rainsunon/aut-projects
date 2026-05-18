import { useState } from "react";
import { GitPullRequest, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useVerifyPr, useRejectPr } from "@/hooks/use-mutations";
import { toast } from "sonner";

interface PrActionsProps {
  runId: string;
  pullRequestUrl: string | null;
}

export function PrActions({ runId, pullRequestUrl }: PrActionsProps) {
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const verify = useVerifyPr(runId);
  const reject = useRejectPr(runId);

  const canSubmit = email.trim().length > 0;

  function handleVerify() {
    verify.mutate(
      { reviewerEmail: email, notes: notes || undefined },
      {
        onSuccess: () => toast.success("Pull request verified"),
        onError: (err) => toast.error(`Verification failed: ${err.message}`),
      },
    );
  }

  function handleReject() {
    if (!confirm("Are you sure you want to reject this pull request?")) return;
    reject.mutate(
      { reviewerEmail: email, notes: notes || undefined },
      {
        onSuccess: () => toast.success("Pull request rejected"),
        onError: (err) => toast.error(`Rejection failed: ${err.message}`),
      },
    );
  }

  return (
    <div className="space-y-5 rounded-xl border bg-card p-6 shadow-sm">
      <h3 className="flex items-center gap-2 text-sm font-medium uppercase text-muted-foreground">
        <GitPullRequest className="h-4 w-4 text-teal-500" />
        Review Pull Request
      </h3>

      {pullRequestUrl && (
        <a
          href={pullRequestUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border bg-muted/50 px-4 py-2.5 text-sm font-medium text-primary hover:bg-muted transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          View Pull Request
        </a>
      )}

      <div className="space-y-2">
        <Label htmlFor="pr-reviewer-email">Reviewer Email</Label>
        <Input
          id="pr-reviewer-email"
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="pr-review-notes">Notes (optional)</Label>
        <Textarea
          id="pr-review-notes"
          placeholder="Any comments..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
        />
      </div>
      <Separator />
      <div className="flex gap-3">
        <Button
          onClick={handleVerify}
          disabled={!canSubmit || verify.isPending}
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          {verify.isPending ? "Verifying..." : "Verify"}
        </Button>
        <Button
          variant="destructive"
          onClick={handleReject}
          disabled={!canSubmit || reject.isPending}
        >
          {reject.isPending ? "Rejecting..." : "Reject"}
        </Button>
      </div>
    </div>
  );
}
