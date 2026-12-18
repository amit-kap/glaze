import { cn } from "@amit-kap/glaze/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-loop-pulse rounded-item bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
