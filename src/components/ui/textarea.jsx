import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "placeholder:text-subtle-foreground border-input bg-surface flex min-h-20 w-full rounded-lg border px-3 py-2.5 text-base shadow-[var(--shadow-1)] outline-none transition-[border-color,box-shadow] duration-200 hover:border-border-strong focus-visible:border-primary/60 focus-visible:ring-[3px] focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm resize-none",
        className
      )}
      {...props} />
  );
}

export { Textarea }
