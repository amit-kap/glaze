"use client"

import * as React from "react"

import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { useHighlightLayer } from "@amit-kap/glaze/hooks/use-highlight-layer"
import { reserveWeight } from "@amit-kap/glaze/lib/label"
import { cn } from "@amit-kap/glaze/lib/utils"

/** What an option puts on its radio: DOM attributes, handlers, ref and render. */
export type SegmentedControlOptionAttributes = Omit<
  React.ComponentPropsWithRef<"span">,
  "children" | "role" | "tabIndex"
> &
  Pick<Radio.Root.Props, "render"> & {
    [key: `data-${string}`]: string | number | boolean | undefined
  }

export type SegmentedControlOption<T extends string> = {
  value: T
  label: React.ReactNode
  /** Drawn before the label. */
  icon?: React.ReactNode
  disabled?: boolean
  /**
   * Attributes for this option's radio, such as `id`, `aria-label` or
   * `data-testid`. `render` draws the radio through another part, such as a
   * tooltip trigger.
   */
  attrs?: SegmentedControlOptionAttributes
}

// Height of an option in a column, inside the track's padding.
const columnHeight = {
  xs: "h-[calc(var(--control-xs)-var(--spacing))]",
  default: "h-[calc(var(--control-md)-var(--spacing))]",
  lg: "h-[calc(var(--control-lg)-var(--spacing)*2)]",
}

// Base UI puts a radio's `id` on its hidden input, so it is set on the radio
// through `render`.
function renderWithId(
  render: Radio.Root.Props["render"],
  id: string | undefined
): Radio.Root.Props["render"] {
  if (id === undefined) return render
  if (typeof render === "function")
    return (props, state) => render({ ...props, id }, state)
  return React.cloneElement(render ?? <span />, { id })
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
  size = "default",
  value,
  onValueChange,
  options,
  iconOnly = false,
  orientation = "horizontal",
  fullWidth = false,
  itemClassName,
}: {
  className?: string
  /** Names the choice for assistive tech; not drawn. */
  label: string
  size?: "xs" | "default" | "lg"
  value: T
  onValueChange: (value: T) => void
  options: SegmentedControlOption<T>[]
  /** Shows only the icons; each label becomes the option's accessible name. */
  iconOnly?: boolean
  orientation?: "horizontal" | "vertical"
  /** Fills the width of its container, the options sharing it equally. */
  fullWidth?: boolean
  /** Classes for every option, such as `size-8` to size an icon rail. */
  itemClassName?: string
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
        "group/segmented-control highlight-scope no-scrollbar inline-flex w-fit max-w-full scroll-fade-x items-center justify-center-safe overflow-x-auto rounded-control bg-muted p-0.5 text-muted-foreground ring-1 ring-border ring-inset",
        // The pill: the layer, drawn like Tabs' indicator.
        "after:border after:border-transparent after:bg-background after:shadow-raised after:duration-(--duration-moderate) dark:after:bg-input",
        "data-full-width:w-full data-[orientation=horizontal]:h-control-md data-[size=lg]:p-1 data-[size=lg]:data-[orientation=horizontal]:h-control-lg data-[size=xs]:data-[orientation=horizontal]:h-control-xs",
        "data-[orientation=vertical]:h-fit data-[orientation=vertical]:scroll-fade-y data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:overflow-x-hidden data-[orientation=vertical]:overflow-y-auto",
        className
      )}
    >
      {options.map((option) => {
        const { id, className, render, ...attrs } = option.attrs ?? {}
        return (
          <Radio.Root
            {...attrs}
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            render={renderWithId(render, id)}
            // Marks the checked option as the one the pill follows.
            data-highlighted={option.value === value ? "" : undefined}
            data-size={size}
            data-orientation={orientation}
            // Sizes are picked here, not by data variants, so a class from
            // itemClassName or attrs replaces them.
            className={cn(
              "relative inline-flex flex-1 items-center justify-center-safe gap-2 rounded-item border border-transparent px-3 text-body font-medium whitespace-nowrap text-muted-foreground transition-[color,border-color,box-shadow,outline-color,font-weight] outline-none group-data-[size=xs]/segmented-control:px-2 group-data-[size=xs]/segmented-control:text-caption hover:text-foreground focus-visible:border-ring data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
              "data-checked:font-strong data-checked:text-foreground",
              // Until the layer has measured (server render, first paint) the
              // checked option draws its own pill, so there is no empty frame.
              "group-[:not([data-highlight])]/segmented-control:data-checked:bg-background group-[:not([data-highlight])]/segmented-control:data-checked:shadow-raised dark:group-[:not([data-highlight])]/segmented-control:data-checked:bg-input",
              orientation === "vertical"
                ? [columnHeight[size], "w-full flex-none justify-start"]
                : "h-full",
              iconOnly && "px-0 group-data-[size=xs]/segmented-control:px-0",
              // Square, unless a full-width row shares its width between them.
              iconOnly &&
                !(fullWidth && orientation === "horizontal") &&
                "aspect-square flex-none",
              iconOnly && orientation === "vertical" && "justify-center",
              itemClassName,
              className
            )}
          >
            {option.icon}
            {iconOnly ? (
              <span className="sr-only">{option.label}</span>
            ) : (
              reserveWeight(option.label, "font-strong")
            )}
          </Radio.Root>
        )
      })}
    </RadioGroup>
  )
}

export { SegmentedControl }
