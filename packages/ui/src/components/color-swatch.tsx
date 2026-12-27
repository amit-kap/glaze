import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

import { formatColor, parseColor } from "@amit-kap/glaze/lib/color"
import { cn } from "@amit-kap/glaze/lib/utils"

// A colour reads as a sample, not a tile: always a full circle, whatever the
// theme's corner radius says.
const sizes = {
  xs: "size-4 rounded-pill",
  sm: "size-6 rounded-pill",
  md: "size-9 rounded-pill",
} as const

/**
 * The checkerboard as a `background` value, for an inline style. In class
 * names, use the `bg-checker` utility.
 */
const checker =
  "repeating-conic-gradient(var(--checker-b) 0 25%, var(--checker-a) 0 50%) 0 0 / calc(var(--checker-size) * 2) calc(var(--checker-size) * 2)"

/**
 * A colour, drawn. The only way Glaze shows a colour value on its own: use it
 * in lists, drill-downs and headers, and let `ColorPicker` edit the value.
 * Decorative by default; pass `label` when the swatch is the only clue to what
 * the colour is, or `render` to make it a button.
 */
function ColorSwatch({
  className,
  value,
  size = "sm",
  label,
  render,
  ...props
}: useRender.ComponentProps<"span"> & {
  /** A fixed CSS colour, as `parseColor` reads it: hex, a colour name, rgb(), oklch() and so on. */
  value: string
  size?: keyof typeof sizes
  /** Names the colour for assistive tech. Omit when text beside it does. */
  label?: string
}) {
  const parsed = parseColor(value)
  const fill = parsed ? formatColor(parsed, "rgb") : undefined
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        "aria-hidden": label ? undefined : true,
        "aria-label": label,
        className: cn(
          // a checkerboard under the colour, so transparency reads as
          // transparency instead of as whatever is behind the swatch
          "inline-block shrink-0 border border-foreground/20 bg-checker",
          sizes[size],
          className
        ),
        style: fill
          ? ({
              "--checker-over": `linear-gradient(${fill}, ${fill})`,
            } as React.CSSProperties)
          : undefined,
      },
      props
    ),
    render,
    state: { slot: "color-swatch", size },
  })
}

export { ColorSwatch, checker }
