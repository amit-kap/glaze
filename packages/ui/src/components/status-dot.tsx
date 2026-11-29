"use client"

import type * as React from "react"

import { cn } from "@amit-kap/glaze/lib/utils"

const states = {
  active: "bg-primary",
  busy: "bg-primary motion-safe:animate-pulse",
  off: "bg-muted-foreground/50",
  error: "bg-destructive",
} as const

type StatusDotState = keyof typeof states

type StatusDotProps = Omit<React.ComponentProps<"span">, "children"> & {
  state: StatusDotState
  /** Names the state for assistive tech. Leave it out when text beside the dot already says it. */
  label?: string
}

/**
 * A small state indicator to put beside a line of text: running, working,
 * off or failed. Decorative unless given a `label`.
 */
function StatusDot({ className, state, label, ...props }: StatusDotProps) {
  return (
    <span
      data-slot="status-dot"
      data-state={state}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "inline-block size-2 shrink-0 rounded-pill",
        states[state],
        className
      )}
      {...props}
    />
  )
}

export type { StatusDotProps, StatusDotState }
export { StatusDot }
