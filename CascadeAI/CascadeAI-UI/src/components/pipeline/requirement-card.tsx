import { useState } from "react";
import { Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useUpdateRequirement } from "@/hooks/use-mutations";
import type { Priority, Requirement, RunStatus } from "@/types/api";

const EDITABLE_STATUSES: RunStatus[] = [
  "PENDING",
  "TRANSCRIBING",
  "ANALYZING",
  "AWAITING_APPROVAL",
];

const PRIORITY_CLASSES = {
  HIGH: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  MEDIUM:
    "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  LOW: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
};

const PRIORITIES: Priority[] = ["HIGH", "MEDIUM", "LOW"];

export function RequirementCard({
  requirement,
  runId,
  runStatus,
}: {
  requirement: Requirement;
  runId: string;
  runStatus: RunStatus;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(requirement.title);
  const [description, setDescription] = useState(requirement.description);
  const [priority, setPriority] = useState<Priority>(requirement.priority);
  const [acceptanceCriteria, setAcceptanceCriteria] = useState(
    requirement.acceptanceCriteria.join("\n"),
  );

  const updateRequirement = useUpdateRequirement(runId);

  function resetForm() {
    setTitle(requirement.title);
    setDescription(requirement.description);
    setPriority(requirement.priority);
    setAcceptanceCriteria(requirement.acceptanceCriteria.join("\n"));
  }

  function handleSave() {
    updateRequirement.mutate(
      {
        requirementId: requirement.id,
        title,
        description,
        priority,
        acceptanceCriteria: acceptanceCriteria
          .split("\n")
          .map((c) => c.trim())
          .filter(Boolean),
      },
      {
        onSuccess: () => setOpen(false),
      },
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{requirement.title}</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className={PRIORITY_CLASSES[requirement.priority]}>
              {requirement.priority}
            </Badge>
            {EDITABLE_STATUSES.includes(runStatus) && (
              <Dialog
                open={open}
                onOpenChange={(val) => {
                  setOpen(val);
                  if (val) resetForm();
                }}
              >
                <DialogTrigger
                  render={
                    <Button variant="ghost" size="icon-sm" />
                  }
                >
                  <Pencil className="h-3.5 w-3.5" />
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Edit Requirement</DialogTitle>
                    <DialogDescription>
                      Update the requirement details below.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="req-title">Title</Label>
                      <Input
                        id="req-title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="req-desc">Description</Label>
                      <Textarea
                        id="req-desc"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Priority</Label>
                      <div className="flex gap-2">
                        {PRIORITIES.map((p) => (
                          <Button
                            key={p}
                            type="button"
                            variant={priority === p ? "default" : "outline"}
                            size="sm"
                            onClick={() => setPriority(p)}
                          >
                            {p}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="req-criteria">
                        Acceptance Criteria{" "}
                        <span className="font-normal text-muted-foreground">
                          (one per line)
                        </span>
                      </Label>
                      <Textarea
                        id="req-criteria"
                        value={acceptanceCriteria}
                        onChange={(e) => setAcceptanceCriteria(e.target.value)}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={handleSave}
                      disabled={updateRequirement.isPending || !title.trim()}
                    >
                      {updateRequirement.isPending ? "Saving..." : "Save"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {requirement.description && (
          <p className="text-sm text-muted-foreground">
            {requirement.description}
          </p>
        )}

        {requirement.acceptanceCriteria?.length > 0 && (
          <div>
            <h4 className="text-xs font-medium uppercase text-muted-foreground mb-1">
              Acceptance Criteria
            </h4>
            <ul className="space-y-1">
              {requirement.acceptanceCriteria.map((criterion, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <span className="mt-0.5 h-4 w-4 rounded border flex-shrink-0" />
                  {criterion}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
