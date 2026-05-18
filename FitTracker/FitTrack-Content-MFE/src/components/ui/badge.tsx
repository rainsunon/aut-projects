import * as React from "react"
import { cn } from "@/lib/utils"

const Badge = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    variant?: "default" | "secondary" | "destructive" | "outline"
  }
>(({ className, variant = "default", ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "border-transparent bg-emerald-500 text-white shadow hover:bg-emerald-600":
            variant === "default",
          "border-transparent bg-zinc-700 text-zinc-200 hover:bg-zinc-600":
            variant === "secondary",
          "border-transparent bg-red-500 text-white shadow hover:bg-red-600":
            variant === "destructive",
          "text-zinc-300 border-zinc-600": variant === "outline",
        },
        className
      )}
      {...props}
    />
  )
})
Badge.displayName = "Badge"

export { Badge }
