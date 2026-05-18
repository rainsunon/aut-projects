import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateRun } from "@/hooks/use-mutations";
import { toast } from "sonner";

export function CreateRunDialog() {
  const [open, setOpen] = useState(false);
  const [fileId, setFileId] = useState("");
  const [fileName, setFileName] = useState("");
  const navigate = useNavigate();
  const createRun = useCreateRun();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    createRun.mutate(
      { transcriptFileId: fileId, transcriptFileName: fileName },
      {
        onSuccess: (run) => {
          setOpen(false);
          setFileId("");
          setFileName("");
          toast.success("Pipeline run created");
          navigate(`/runs/${run.id}`);
        },
        onError: (err) => toast.error(`Failed to create run: ${err.message}`),
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>New Run</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Start a New Pipeline Run</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file-id">Transcript File ID</Label>
            <Input
              id="file-id"
              placeholder="e.g., meeting-2026-04-02"
              value={fileId}
              onChange={(e) => setFileId(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="file-name">Transcript File Name</Label>
            <Input
              id="file-name"
              placeholder="e.g., sprint-planning.txt"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={createRun.isPending}>
            {createRun.isPending ? "Creating..." : "Create Run"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
