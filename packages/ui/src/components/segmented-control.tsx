"use client"

import type { ReactNode } from "react"

import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { useHighlightLayer } from "@amit-kap/glaze/hooks/use-highlight-layer"
import { reserveWeight } from "@amit-kap/glaze/lib/label"
import { cn } from "@amit-kap/glaze/lib/utils"

export type SegmentedControlOption<T extends string> = {
  value: T
  label: ReactNode
  /** Drawn before the label. */
  icon?: ReactNode
  disabled?: boolean
}

// One choice from a short, always-visible set: mode, density, viewport.
// A radio group with a muted track and a pill behind the checked option, so a
// screen reader hears one choice from a set, not tabs without panels. Reach
// for ToggleGroup when several can be on at once, and Select when the list is
// too long to show at once.
//
// The pill is the highlight-scope layer, the same one menus use: the hook
// follows the row marked data-highlighted, and here that is the checked
// option. It is set from the value, so the pill sits on the checked option
// from the first render and only travels when the value changes.
function SegmentedControl<T extends string>({
  className,
  label,
  size = "sm",
  value,
  onValueChange,
  options,
  iconOnly = false,
  orientation = "horizontal",
  fullWidth = false,
}: {
  className?: string
  /** Names the choice for assistive tech; not drawn. */
  label: string
  size?: "mini" | "sm" | "default"
  value: T
  onValueChange: (value: T) => void
  options: SegmentedControlOption<T>[]
  /** Shows only the icons; each label becomes the option's accessible name. */
  iconOnly?: boolean
  orientation?: "horizontal" | "vertical"
  /** Fills the width of its container, the options sharing it equally. */
  fullWidth?: boolean
}) {
  const layerRef = useHighlightLayer<HTMLDivElement>()

  return (
    <RadioGroup
      ref={layerRef}
      data-slot="segmented-control"
      data-size={size}
      data-orientation={orientation}
      data-full-width={fullWidth ? "" : undefined}
      aria-label={label}
      value={value}
      onValueChange={(next) => onValueChange(next as T)}
      className={cn(
        "group/segmented-control highlight-scope no-scrollbar inline-flex w-fit max-w-full scroll-fade-x items-center justify-center-safe overflow-x-auto rounded-control bg-muted p-1 text-muted-foreground ring-1 ring-border ring-inset",
        // The pill: the layer, drawn like Tabs' indicator.
        "after:border after:border-transparent after:bg-background after:shadow-raised after:duration-(--duration-moderate) dark:after:bg-input",
        "data-full-width:w-full data-[orientation=horizontal]:h-control-lg data-[size=mini]:p-0.5 data-[size=mini]:data-[orientation=horizontal]:h-control-xs data-[size=sm]:p-0.5 data-[size=sm]:data-[orientation=horizontal]:h-control-sm",
        "data-[orientation=vertical]:h-fit data-[orientation=vertical]:scroll-fade-y data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:overflow-x-hidden data-[orientation=vertical]:overflow-y-auto",
        className
      )}
    >
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          // Marks the checked option as the one the pill follows.
          data-highlighted={option.value === value ? "" : undefined}
          data-size={size}
          data-orientation={orientation}
          className={cn(
            "relative inline-flex h-control-sm flex-1 items-center justify-center-safe gap-2 rounded-item border border-transparent px-3 text-body font-medium whitespace-nowrap text-foreground/60 transition-[color,border-color,box-shadow,outline-color,font-weight] outline-none group-data-[orientation=vertical]/segmented-control:w-full group-data-[orientation=vertical]/segmented-control:flex-none group-data-[orientation=vertical]/segmented-control:justify-start group-data-[size=mini]/segmented-control:px-2 group-data-[size=mini]/segmented-control:text-caption hover:text-foreground focus-visible:border-ring data-[orientation=horizontal]:data-[size=mini]:h-full data-[orientation=vertical]:data-[size=mini]:h-[calc(var(--control-xs)-var(--spacing))] data-[orientation=horizontal]:data-[size=sm]:h-full data-[orientation=vertical]:data-[size=sm]:h-[calc(var(--control-sm)-var(--spacing))] dark:text-muted-foreground dark:hover:text-foreground data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
            "data-checked:font-strong data-checked:text-foreground dark:data-checked:text-foreground",
            // Until the layer has measured (server render, first paint) the
            // checked option draws its own pill, so there is no empty frame.
            "group-[:not([data-highlight])]/segmented-control:data-checked:bg-background group-[:not([data-highlight])]/segmented-control:data-checked:shadow-raised dark:group-[:not([data-highlight])]/segmented-control:data-checked:bg-input",
            iconOnly && "px-0 group-data-[size=mini]/segmented-control:px-0",
            iconOnly &&
              "aspect-square flex-none group-data-[orientation=vertical]/segmented-control:justify-center"
          )}
        >
          {option.icon}
          {iconOnly ? (
            <span className="sr-only">{option.label}</span>
          ) : (
            reserveWeight(option.label, "font-strong")
          )}
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}

export { SegmentedControl }
