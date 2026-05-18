export function LoadingSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-card shadow-sm p-6 animate-pulse">
          <div className="flex items-start gap-4">
            <div className="h-6 w-6 rounded-full bg-linear-to-r from-muted via-muted-foreground/5 to-muted" />
            <div className="flex-1 space-y-3">
              <div className="h-4 w-1/4 rounded bg-linear-to-r from-muted via-muted-foreground/5 to-muted" />
              <div className="h-3 w-3/5 rounded bg-linear-to-r from-muted via-muted-foreground/5 to-muted" />
              <div className="h-3 w-2/5 rounded bg-linear-to-r from-muted via-muted-foreground/5 to-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
