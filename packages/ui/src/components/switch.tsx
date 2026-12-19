"use client"

import type { ReactNode } from "react"
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "@amit-kap/glaze/lib/utils"
import { choiceState } from "@amit-kap/glaze/lib/control-styles"

// With icons, the switch is a pill track holding both icons, and a thumb
// slides behind the active one. The cells are `relative` so icons paint above
// the sliding thumb without z-index. Icon color and thumb position both
// follow data-checked.
const iconSizes = {
  sm: {
    // the cell is the root height less its padding, so it follows density.
    root: "h-control-xs p-0.5 [--switch-cell:calc(var(--control-xs)-var(--space))] [--switch-icon:calc(var(--switch-cell)*0.7)]",
    cell: "size-(--switch-cell) [&_svg:not([class*='size-'])]:size-(--switch-icon)",
    // start offset = root padding; travel = one cell width.
    thumb:
      "inset-y-0.5 inset-s-0.5 size-(--switch-cell) data-checked:translate-x-(--switch-cell) rtl:data-checked:-translate-x-(--switch-cell)",
  },
  default: {
    root: "h-control-md p-1 [--switch-cell:calc(var(--control-md)-var(--space)*2)] [--switch-icon:calc(var(--switch-cell)*0.75)]",
    cell: "size-(--switch-cell) [&_svg:not([class*='size-'])]:size-(--switch-icon)",
    thumb:
      "inset-y-1 inset-s-1 size-(--switch-cell) data-checked:translate-x-(--switch-cell) rtl:data-checked:-translate-x-(--switch-cell)",
  },
}

// Both icons or neither: one alone has no meaning.
type SwitchIcons =
  | { icon?: undefined; checkedIcon?: undefined }
  | {
      /** Icon for the unchecked (start) side. */
      icon: ReactNode
      /** Icon for the checked (end) side. */
      checkedIcon: ReactNode
    }

type SwitchProps = SwitchPrimitive.Root.Props & {
  size?: "sm" | "default"
} & SwitchIcons

function Switch({
  className,
  size = "default",
  icon,
  checkedIcon,
  ...props
}: SwitchProps) {
  const withIcons = icon !== undefined && checkedIcon !== undefined

  if (withIcons) {
    const cell = cn("relative grid place-items-center", iconSizes[size].cell)
    return (
      <SwitchPrimitive.Root
        data-slot="switch"
        data-size={size}
        data-variant="icon"
        className={cn(
          "group/switch relative inline-flex shrink-0 items-center rounded-pill border bg-secondary transition-colors outline-none",
          choiceState,
          iconSizes[size].root,
          className
        )}
        {...props}
      >
        <SwitchPrimitive.Thumb
          data-slot="switch-thumb"
          className={cn(
            "pointer-events-none absolute rounded-pill bg-primary transition-transform duration-(--duration-moderate) ease-spring",
            iconSizes[size].thumb
          )}
        />
        <span
          data-slot="switch-off-icon"
          className={cn(
            cell,
            "text-muted-foreground transition-colors duration-(--duration-moderate) group-data-[unchecked]/switch:text-primary-foreground"
          )}
        >
          {icon}
        </span>
        <span
          data-slot="switch-on-icon"
          className={cn(
            cell,
            "text-muted-foreground transition-colors duration-(--duration-moderate) group-data-[checked]/switch:text-primary-foreground"
          )}
        >
          {checkedIcon}
        </span>
      </SwitchPrimitive.Root>
    )
  }

  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-pill border border-transparent transition outline-none group-has-[:focus-visible]/field-label:border-transparent group-has-[:focus-visible]/field-label:ring-0 after:absolute after:-inset-x-3 after:-inset-y-2 data-[size=default]:h-(--switch-height) data-[size=default]:w-(--switch-width) data-[size=sm]:h-(--switch-height-sm) data-[size=sm]:w-(--switch-width-sm) data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80",
        choiceState,
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-pill bg-background ring-0 transition-transform group-data-[size=default]/switch:size-(--switch-thumb) group-data-[size=sm]/switch:size-(--switch-thumb-sm) group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-(--spacing(0.5)))] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-(--spacing(0.5)))] rtl:group-data-[size=default]/switch:data-checked:translate-x-[calc(-100%+(--spacing(0.5)))] rtl:group-data-[size=sm]/switch:data-checked:translate-x-[calc(-100%+(--spacing(0.5)))] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
export type { SwitchProps }
