import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@amit-kap/glaze/lib/utils"
import {
  fieldState,
  fieldStateQuiet,
  textControl,
  textControlXs,
} from "@amit-kap/glaze/lib/control-styles"

function Input({
  className,
  type,
  size = "default",
  variant = "default",
  ...props
}: Omit<React.ComponentProps<"input">, "size"> & {
  size?: "xs" | "default" | "lg"
  /** `quiet`: no border or fill until hovered, for a value beside its label. */
  variant?: "default" | "quiet"
}) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      data-size={size}
      data-variant={variant}
      className={cn(
        "h-control-md w-full min-w-0 rounded-control border border-input bg-(--input-fill) px-2.5 py-1 transition-colors outline-none file:inline-flex file:h-control-xs file:border-0 file:bg-transparent file:text-body file:font-medium file:text-foreground placeholder:text-muted-foreground data-[size=lg]:h-control-lg data-[size=xs]:h-control-xs data-[size=xs]:rounded-(--button-radius-xs) data-[size=xs]:px-2 data-[size=xs]:py-0 dark:bg-input/30",
        textControl,
        textControlXs,
        variant === "quiet" ? fieldStateQuiet : fieldState,
        className
      )}
      {...props}
    />
  )
}

export { Input }
