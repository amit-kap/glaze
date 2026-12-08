import { cn } from "@amit-kap/glaze/lib/utils"
import { Loader2Icon } from "lucide-react"

type SpinnerProps = React.ComponentProps<"svg"> & {
  /** The spinner's accessible name. Defaults to "Loading". */
  label?: string
  /**
   * Wait `--delay-loading` before the spinner appears, so a quick action
   * never flashes one. Off by default: the spinner shows at once.
   */
  delayed?: boolean
}

function Spinner({
  className,
  label = "Loading",
  delayed,
  ...props
}: SpinnerProps) {
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label={label}
      className={cn(
        "size-4 animate-spin",
        delayed && "loading-delay",
        className
      )}
      {...props}
    />
  )
}

export type { SpinnerProps }
export { Spinner }
