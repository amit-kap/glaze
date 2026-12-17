"use client"


import * as React from "react"
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area"
import { cn } from "@amit-kap/glaze/lib/utils"

type ScrollAreaOrientation = "vertical" | "horizontal" | "both"

// The bars the area draws itself. A `ScrollBar` a caller adds by hand for an
// orientation the area already covers draws nothing, so the old way
// (`<ScrollBar orientation="horizontal" />` inside a default area) still works
// and never shows two bars.
const ScrollAreaOrientationContext =
  React.createContext<ScrollAreaOrientation | null>(null)

// The edge fade follows the axes that scroll: one utility per axis, and one
// for both because the axes share an animation list and a mask.
const fadeClass = {
  vertical: "scroll-fade-y",
  horizontal: "scroll-fade-x",
  both: "scroll-fade-xy",
} as const

function ScrollArea({
  className,
  children,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Root.Props & { orientation?: ScrollAreaOrientation }) {
  return (
    <ScrollAreaOrientationContext.Provider value={orientation}>
      <ScrollAreaPrimitive.Root
        data-slot="scroll-area"
        className={cn(
          "relative transition-[color,box-shadow] has-[>[data-slot=scroll-area-viewport]:focus-visible]:outline-1 has-[>[data-slot=scroll-area-viewport]:focus-visible]:-outline-offset-1 has-[>[data-slot=scroll-area-viewport]:focus-visible]:outline-ring has-[>[data-slot=scroll-area-viewport]:focus-visible]:outline-solid",
          className
        )}
        {...props}
      >
        <ScrollAreaPrimitive.Viewport
          data-slot="scroll-area-viewport"
          className={cn(
            "size-full rounded-[inherit] outline-none",
            fadeClass[orientation]
          )}
        >
          {children}
        </ScrollAreaPrimitive.Viewport>
        {orientation !== "horizontal" && (
          <ScrollBarPart orientation="vertical" />
        )}
        {orientation !== "vertical" && (
          <ScrollBarPart orientation="horizontal" />
        )}
        <ScrollAreaPrimitive.Corner />
      </ScrollAreaPrimitive.Root>
    </ScrollAreaOrientationContext.Provider>
  )
}

function ScrollBar({
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  const area = React.useContext(ScrollAreaOrientationContext)
  if (area === "both" || area === orientation) return null
  return <ScrollBarPart orientation={orientation} {...props} />
}

// The grab area is 10px; the thumb inside it is 4px at rest and 8px while the
// bar is hovered or pressed (Base UI sets no attribute for a drag, and the
// pressed state is the drag), colour and size moving with the motion tokens.
// The track has no fill. A bar shows only where there is overflow.
function ScrollBarPart({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "group/scrollbar flex touch-none justify-center p-px select-none data-horizontal:h-2.5 data-horizontal:flex-col data-vertical:h-full data-vertical:w-2.5",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative rounded-pill bg-scrollbar-thumb transition-[background-color,width,height] duration-(--duration-fast) ease-standard group-hover/scrollbar:bg-scrollbar-thumb-hover group-active/scrollbar:bg-scrollbar-thumb-hover data-horizontal:h-1 data-horizontal:group-hover/scrollbar:h-2 data-horizontal:group-active/scrollbar:h-2 data-vertical:w-1 data-vertical:group-hover/scrollbar:w-2 data-vertical:group-active/scrollbar:w-2"
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export { ScrollArea, ScrollBar }
