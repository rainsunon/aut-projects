import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function AppHeader() {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center px-6">
        <Link to="/" className="flex items-center gap-2.5 font-semibold text-lg">
          {/* Cascade icon — three overlapping rounded bars */}
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="text-primary"
          >
            <rect x="3" y="4" width="14" height="4" rx="2" fill="currentColor" opacity="0.45" />
            <rect x="5" y="10" width="14" height="4" rx="2" fill="currentColor" opacity="0.7" />
            <rect x="7" y="16" width="14" height="4" rx="2" fill="currentColor" />
          </svg>
          <span className="text-primary tracking-tight">Cascade</span>
          <span className="text-muted-foreground/70 font-light tracking-tight">AI</span>
        </Link>

        <nav className="ml-8 flex items-center gap-1 text-sm">
          <Link
            to="/"
            className={cn(
              "rounded-md px-3 py-1.5 font-medium transition-colors",
              location.pathname === "/"
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            Dashboard
          </Link>
        </nav>

        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
