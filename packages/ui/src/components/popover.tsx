"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { cn } from "@amit-kap/glaze/lib/utils"
import { popupMotion, popupSurface } from "@amit-kap/glaze/lib/popup-styles"
import { usePortalContainer } from "@amit-kap/glaze/components/portal-container"
import { usePopupScope } from "@amit-kap/glaze/lib/popup-scope"

function Popover({ ...props }: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

/**
 * Opens on click. Set `openOnHover` to open on hover too, like a preview card;
 * `delay` (ms before opening) and `closeDelay` (ms before closing) tune it.
 * Both need `openOnHover`.
 */
function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  sticky,
  anchor,
  collisionPadding,
  collisionAvoidance,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    | "align"
    | "alignOffset"
    | "side"
    | "sideOffset"
    | "sticky"
    | "anchor"
    | "collisionPadding"
    | "collisionAvoidance"
  >) {
  const container = usePortalContainer()
  const scope = usePopupScope()
  return scope.wrap(
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        sticky={sticky}
        anchor={anchor}
        collisionPadding={collisionPadding}
        collisionAvoidance={collisionAvoidance}
        className="isolate z-overlay"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          {...scope.props}
          className={cn(
            popupSurface,
            popupMotion,
            "z-overlay flex w-72 flex-col gap-2.5 p-2.5 text-body outline-hidden",
            className
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-0.5 text-body", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("font-medium", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
