"use client"

import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { cn } from "@amit-kap/glaze/lib/utils"

type ProgressProps = ProgressPrimitive.Root.Props & {
  /** `neutral` fills with the text colour, for a quiet reading such as usage. Default `primary`. */
  tone?: "primary" | "neutral"
  /** Draws a tick on the track at this value, such as a limit. Say what it means in a label or tooltip. */
  threshold?: number
}

function Progress({
  className,
  children,
  value,
  tone = "primary",
  threshold,
  ...props
}: ProgressProps) {
  const { min = 0, max = 100 } = props
  const at =
    threshold === undefined
      ? undefined
      : Math.min(100, Math.max(0, ((threshold - min) / (max - min)) * 100))
  return (
    <ProgressPrimitive.Root
      value={value}
      data-slot="progress"
      data-tone={tone}
      className={cn("group/progress flex flex-wrap gap-3", className)}
      {...props}
    >
      {children}
      <div className="relative w-full">
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
        {at !== undefined ? (
          <span
            aria-hidden
            data-slot="progress-threshold"
            className="absolute -inset-y-0.5 w-px bg-foreground/60"
            style={{ insetInlineStart: `${at}%` }}
          />
        ) : null}
      </div>
    </ProgressPrimitive.Root>
  )
}

function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
  return (
    <ProgressPrimitive.Track
      className={cn(
        "relative flex h-1 w-full items-center overflow-x-hidden rounded-pill bg-muted",
        className
      )}
      data-slot="progress-track"
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: ProgressPrimitive.Indicator.Props) {
  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      className={cn(
        "h-full bg-primary transition-[width] group-data-[tone=neutral]/progress:bg-foreground/70",
        className
      )}
      {...props}
    />
  )
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      className={cn("text-body font-medium", className)}
      data-slot="progress-label"
      {...props}
    />
  )
}

function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return (
    <ProgressPrimitive.Value
      className={cn(
        "ms-auto text-body text-muted-foreground tabular-nums",
        className
      )}
      data-slot="progress-value"
      {...props}
    />
  )
}

export type { ProgressProps }
export {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressValue,
}
