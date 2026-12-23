"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@amit-kap/glaze/lib/utils"
import { reserveWeight } from "@amit-kap/glaze/lib/label"
import { observeDirection } from "@amit-kap/glaze/lib/observe-direction"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list relative no-scrollbar inline-flex w-fit max-w-full scroll-fade-x items-center justify-center-safe overflow-x-auto rounded-control p-0.5 text-muted-foreground group-data-horizontal/tabs:h-control-md group-data-vertical/tabs:h-fit group-data-vertical/tabs:max-h-full group-data-vertical/tabs:scroll-fade-y group-data-vertical/tabs:flex-col group-data-vertical/tabs:overflow-x-hidden group-data-vertical/tabs:overflow-y-auto data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-3 bg-transparent",
      },
      // The whole list is the control height, so it lines up with a Button of
      // the same size; the tabs inside are smaller by the padding, which stays
      // on whole pixels (2px, 4px at lg).
      size: {
        xs: "group-data-horizontal/tabs:h-control-xs",
        default: "",
        lg: "p-1 group-data-horizontal/tabs:h-control-lg",
      },
    },
    // A line list has no track to pad: the tabs sit on the baseline.
    compoundVariants: [{ variant: "line", class: "p-0" }],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      data-size={size}
      className={cn(tabsListVariants({ variant, size }), className)}
      {...props}
    >
      <TabsIndicator />
      {children}
    </TabsPrimitive.List>
  )
}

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

function TabsTrigger({
  className,
  children,
  ...props
}: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-[calc(var(--control-md)-var(--spacing))] flex-1 items-center justify-center-safe gap-2 rounded-item border border-transparent px-3 text-body font-medium whitespace-nowrap text-muted-foreground transition-[color,border-color,box-shadow,outline-color,font-weight] group-data-[size=lg]/tabs-list:h-[calc(var(--control-lg)-var(--spacing)*2)] group-data-[size=xs]/tabs-list:h-[calc(var(--control-xs)-var(--spacing))] group-data-[size=xs]/tabs-list:px-2 group-data-[size=xs]/tabs-list:text-caption group-data-[variant=line]/tabs-list:px-0! group-data-horizontal/tabs:h-full group-data-vertical/tabs:w-full group-data-vertical/tabs:flex-none group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring disabled:pointer-events-none disabled:opacity-disabled aria-disabled:pointer-events-none aria-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        "data-active:font-strong data-active:text-foreground",
        className
      )}
      {...props}
    >
      {reserveWeight(children, "font-strong")}
    </TabsPrimitive.Tab>
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "flex-1 text-body outline-none focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid",
        className
      )}
      {...props}
    />
  )
}

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  TabsIndicator,
  tabsListVariants,
}
