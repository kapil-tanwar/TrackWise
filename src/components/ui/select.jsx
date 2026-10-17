import * as React from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

/* Native <select> with the themed field styling. Keeps mobile pickers and
   form semantics intact; accepts the same props as a <select>. */
function Select({ className, children, ...props }) {
  return (
    <div className="relative">
      <select
        data-slot="select"
        className={cn(
          "border-input bg-surface text-foreground h-10 w-full appearance-none rounded-lg border pr-9 pl-3 text-base shadow-[var(--shadow-1)] outline-none transition-[border-color,box-shadow] duration-200 hover:border-border-strong focus-visible:border-primary/60 focus-visible:ring-[3px] focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm [&>option]:bg-popover [&>option]:text-popover-foreground",
          className
        )}
        {...props}>
        {children}
      </select>
      <ChevronDown className="text-subtle-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
    </div>
  );
}

export { Select }
