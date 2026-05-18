import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useApproveRun, useRejectRun } from "@/hooks/use-mutations";
import { toast } from "sonner";

export function ApprovalActions({ runId }: { runId: string }) {
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [repoFullName, setRepoFullName] = useState("");
  const approve = useApproveRun(runId);
  const reject = useRejectRun(runId);

  const canSubmit = email.trim().length > 0 && repoFullName.trim().length > 0;

  function handleApprove() {
    approve.mutate(
      { reviewerEmail: email, notes: notes || undefined, repoFullName },
      {
        onSuccess: () => toast.success("Requirements approved"),
        onError: (err) => toast.error(`Approval failed: ${err.message}`),
      },
    );
  }

  function handleReject() {
    if (!confirm("Are you sure you want to reject these requirements?")) return;
    reject.mutate(
      { reviewerEmail: email, notes: notes || undefined },
      {
        onSuccess: () => toast.success("Requirements rejected"),
        onError: (err) => toast.error(`Rejection failed: ${err.message}`),
      },
    );
  }

  return (
    <div className="space-y-5 rounded-xl border bg-card p-6 shadow-sm">
      <h3 className="flex items-center gap-2 text-sm font-medium uppercase text-muted-foreground">
        <ShieldCheck className="h-4 w-4 text-amber-500" />
        Review Requirements
      </h3>
      <div className="space-y-2">
        <Label htmlFor="reviewer-email">Reviewer Email</Label>
        <Input
          id="reviewer-email"
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="repo-full-name">Target Repository</Label>
        <Input
          id="repo-full-name"
          type="text"
          placeholder="owner/repo"
          value={repoFullName}
          onChange={(e) => setRepoFullName(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="review-notes">Notes (optional)</Label>
        <Textarea
          id="review-notes"
          placeholder="Any comments..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
        />
      </div>
      <Separator />
      <div className="flex gap-3">
        <Button
          onClick={handleApprove}
          disabled={!canSubmit || approve.isPending}
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          {approve.isPending ? "Approving..." : "Approve"}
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
