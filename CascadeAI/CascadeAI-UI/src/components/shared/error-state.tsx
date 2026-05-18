import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 p-14 text-center shadow-sm">
      <AlertTriangle className="h-10 w-10 text-destructive/60 mb-3" />
      <h3 className="text-lg font-medium text-destructive">
        Something went wrong
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {message || "An unexpected error occurred."}
      </p>
      {onRetry && (
        <Button variant="default" className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
