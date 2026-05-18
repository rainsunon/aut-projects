import { useCallback, useRef, useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import { useUploadTranscript } from "@/hooks/use-mutations";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function FileUploadZone() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const upload = useUploadTranscript();

  const handleFile = useCallback(
    (file: File) => {
      upload.mutate(file, {
        onSuccess: () => toast.success("File uploaded successfully"),
        onError: (err) => toast.error(`Upload failed: ${err.message}`),
      });
    },
    [upload],
  );

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function onDragOver(e: React.DragEvent) {
    e.preventDefault();
    setDragging(true);
  }

  function onDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
  }

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  }

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      disabled={upload.isPending}
      className={cn(
        "flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-10 text-center transition-all duration-200",
        dragging
          ? "border-primary bg-primary/8 scale-[1.01]"
          : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50",
        upload.isPending && "pointer-events-none opacity-60",
      )}
    >
      <div className="rounded-full bg-primary/10 p-3 mb-1">
        {upload.isPending ? (
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
        ) : (
          <Upload className="h-8 w-8 text-primary" />
        )}
      </div>
      <div>
        <p className="text-base font-medium">
          {upload.isPending ? "Uploading..." : "Upload Transcript"}
        </p>
        <p className="text-sm text-muted-foreground">
          Drag & drop or click to select a file
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={onChange}
      />
    </button>
  );
}
