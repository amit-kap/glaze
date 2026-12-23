"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cn } from "@amit-kap/glaze/lib/utils"
import { observeDirection } from "@amit-kap/glaze/lib/observe-direction"

// One indicator per list slides to the active tab, instead of each trigger
// switching its own background. Base UI measures the active tab into
// --active-tab-*; the indicator moves on translate and resizes to match.
// It is anchored at inline-start, so RTL measures from --active-tab-right.
// Rendered before the triggers, so they paint above it.
function TabsIndicator({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Indicator>) {
  // Base UI measures while rendering and on a resize, and a change of `dir`
  // is neither: render again then.
  const [, remeasure] = React.useReducer((count: number) => count + 1, 0)
  const watch = React.useCallback(
    (node: HTMLSpanElement | null) => {
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
      if (!node) return
      const unwatch = observeDirection(node, remeasure)
      return () => {
        unwatch()
        if (typeof ref === "function") ref(null)
        else if (ref) ref.current = null
      }
    },
    [ref]
  )
  return (
    <TabsPrimitive.Indicator
      ref={watch}
      data-slot="tabs-indicator"
      className={cn(
        "pointer-events-none absolute inset-s-0 top-0 transition-[translate,width,height] duration-(--duration-moderate) ease-spring",
        "group-data-[variant=default]/tabs-list:h-(--active-tab-height) group-data-[variant=default]/tabs-list:w-(--active-tab-width) group-data-[variant=default]/tabs-list:translate-x-(--active-tab-left) group-data-[variant=default]/tabs-list:translate-y-(--active-tab-top) group-data-[variant=default]/tabs-list:rounded-item group-data-[variant=default]/tabs-list:border group-data-[variant=default]/tabs-list:border-transparent group-data-[variant=default]/tabs-list:bg-background group-data-[variant=default]/tabs-list:shadow-raised rtl:group-data-[variant=default]/tabs-list:-translate-x-(--active-tab-right) dark:group-data-[variant=default]/tabs-list:bg-input",
        "group-data-[variant=line]/tabs-list:rounded-pill group-data-[variant=line]/tabs-list:bg-foreground group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:top-auto group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:bottom-0 group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:h-(--tab-indicator) group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:w-(--active-tab-width) group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:translate-x-(--active-tab-left) group-data-vertical/tabs:group-data-[variant=line]/tabs-list:h-(--active-tab-height) group-data-vertical/tabs:group-data-[variant=line]/tabs-list:w-(--tab-indicator) group-data-vertical/tabs:group-data-[variant=line]/tabs-list:translate-x-[calc(var(--active-tab-left)+var(--active-tab-width)+var(--tab-indicator))] group-data-vertical/tabs:group-data-[variant=line]/tabs-list:translate-y-(--active-tab-top) rtl:group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:-translate-x-(--active-tab-right) rtl:group-data-vertical/tabs:group-data-[variant=line]/tabs-list:translate-x-[calc(-1*(var(--active-tab-right)+var(--active-tab-width)+var(--tab-indicator)))]",
        className
      )}
      {...props}
    />
  )
}

export { TabsIndicator }
