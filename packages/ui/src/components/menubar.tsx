"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { Menubar as MenubarPrimitive } from "@base-ui/react/menubar"
import { cn } from "@amit-kap/glaze/lib/utils"
import { createMenuParts } from "@amit-kap/glaze/lib/menu-parts"

const parts = createMenuParts("menubar", {
  content: {
    align: "start",
    alignOffset: -4,
    side: "bottom",
    sideOffset: 8,
    className: "w-(--anchor-width) min-w-36",
  },
  subContentClassName: "min-w-32",
})

function Menubar({ className, ...props }: MenubarPrimitive.Props) {
  return (
    <MenubarPrimitive
      data-slot="menubar"
      className={cn(
        "flex h-control-md items-center gap-0.5 rounded-control border p-0.75",
        className
      )}
      {...props}
    />
  )
}

function MenubarMenu({ ...props }: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root data-slot="menubar-menu" {...props} />
}

function MenubarTrigger({ className, ...props }: MenuPrimitive.Trigger.Props) {
  return (
    <MenuPrimitive.Trigger
      data-slot="menubar-trigger"
      className={cn(
        "flex items-center rounded-item-sm px-1.5 py-0.5 text-body font-medium outline-hidden select-none hover:bg-hover-fill aria-expanded:bg-hover-fill",
        className
      )}
      {...props}
    />
  )
}

const MenubarGroup = parts.Group
const MenubarPortal = parts.Portal
const MenubarContent = parts.Content
const MenubarItem = parts.Item
const MenubarCheckboxItem = parts.CheckboxItem
const MenubarRadioGroup = parts.RadioGroup
const MenubarRadioItem = parts.RadioItem
const MenubarLabel = parts.Label
const MenubarSeparator = parts.Separator
const MenubarShortcut = parts.Shortcut
const MenubarSub = parts.Sub
const MenubarSubTrigger = parts.SubTrigger
const MenubarSubContent = parts.SubContent

export {
  Menubar,
  MenubarPortal,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarGroup,
  MenubarSeparator,
  MenubarLabel,
  MenubarItem,
  MenubarShortcut,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
}
