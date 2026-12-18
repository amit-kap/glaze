"use client"

import { useLoadingDelay } from "@amit-kap/glaze/hooks/use-loading-delay"
import { cn } from "@amit-kap/glaze/lib/utils"
import { Loader2Icon } from "lucide-react"

type SpinnerProps = React.ComponentProps<"svg"> & {
  /** The spinner's accessible name. Defaults to "Loading". */
  label?: string
  /**
   * Wait `--delay-loading` before the spinner is added to the page, so a
   * quick action never flashes or announces one. Off by default: the spinner
   * shows at once.
   */
  delayed?: boolean
}

function Spinner({
  className,
  label = "Loading",
  delayed,
  ...props
}: SpinnerProps) {
  const passed = useLoadingDelay(delayed ?? false)
  if (delayed && !passed) return null
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label={label}
      className={cn(
        "size-4 animate-loop-spin",
        delayed &&
          "transition-opacity duration-(--duration-fade-fast) ease-standard starting:opacity-0",
        className
      )}
      {...props}
    />
  )
}

export type { SpinnerProps }
export { Spinner }
