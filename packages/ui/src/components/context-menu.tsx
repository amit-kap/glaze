"use client"

import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu"
import { cn } from "@amit-kap/glaze/lib/utils"
import { createMenuParts } from "@amit-kap/glaze/lib/menu-parts"

const parts = createMenuParts("context-menu", {
  Positioner: ContextMenuPrimitive.Positioner,
  content: {
    align: "start",
    alignOffset: 4,
    side: "right",
    sideOffset: 0,
    className: "min-w-36",
  },
  subContentClassName: "min-w-36",
})

function ContextMenu({ ...props }: ContextMenuPrimitive.Root.Props) {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />
}

function ContextMenuTrigger({
  className,
  ...props
}: ContextMenuPrimitive.Trigger.Props) {
  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      className={cn("select-none", className)}
      {...props}
    />
  )
}

const ContextMenuContent = parts.Content
const ContextMenuItem = parts.Item
const ContextMenuCheckboxItem = parts.CheckboxItem
const ContextMenuRadioItem = parts.RadioItem
const ContextMenuLabel = parts.Label
const ContextMenuSeparator = parts.Separator
const ContextMenuShortcut = parts.Shortcut
const ContextMenuGroup = parts.Group
const ContextMenuPortal = parts.Portal
const ContextMenuSub = parts.Sub
const ContextMenuSubContent = parts.SubContent
const ContextMenuSubTrigger = parts.SubTrigger
const ContextMenuRadioGroup = parts.RadioGroup

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
}
