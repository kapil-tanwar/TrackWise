import * as React from "react"

import { cn } from "@/lib/utils"

function Input({
  className,
  type,
  ...props
}) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-subtle-foreground selection:bg-primary selection:text-primary-foreground border-input bg-surface flex h-10 w-full min-w-0 rounded-lg border px-3 py-1 text-base shadow-[var(--shadow-1)] outline-none transition-[border-color,box-shadow,background-color] duration-200 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium hover:border-border-strong disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-muted md:text-sm",
        "focus-visible:border-primary/60 focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none",
        "aria-invalid:ring-destructive/25 aria-invalid:border-destructive",
        className
      )}
      {...props} />
  );
}

export { Input }
