import {
  fieldSize,
  fieldSurface,
  fieldWithinState,
} from "@amit-kap/glaze/lib/control-styles"
import { cn } from "@amit-kap/glaze/lib/utils"
import { cva } from "class-variance-authority"

const numberFieldVariants = cva(
  cn(
    fieldSurface,
    "group/number-field flex w-full min-w-0 items-center text-body",
    // Hover, focus, invalid and disabled, like every other field box.
    fieldWithinState
  ),
  {
    variants: {
      size: {
        xs: fieldSize.xs,
        default: fieldSize.default,
        lg: fieldSize.lg,
      },
    },
    defaultVariants: { size: "default" },
  }
)

export { numberFieldVariants }
