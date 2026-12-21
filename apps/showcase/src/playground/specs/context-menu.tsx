import { StarIcon } from "lucide-react"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@amit-kap/glaze/components/context-menu"
import { jsxElement, jsxProp } from "../code"
import { MENU_ITEMS, menuCode } from "../menu"
import { definePlayground } from "../types"

const controls = {
  count: { type: "number", label: "Items", default: 4, min: 2, max: 8 },
  label: { type: "boolean", label: "Group label", default: false },
  icon: { type: "boolean", label: "Icon", default: false },
  shortcuts: { type: "boolean", label: "Shortcuts", default: false },
  checkbox: { type: "boolean", label: "Checkbox item", default: false },
  submenu: { type: "boolean", label: "Submenu", default: false },
  destructive: { type: "boolean", label: "Destructive item", default: false },
} as const

const AREA =
  "flex h-32 w-64 items-center justify-center rounded-control border border-dashed text-body"

export default definePlayground({
  controls,
  render(values) {
    const { count, label, icon, shortcuts } = values
    const items = MENU_ITEMS.slice(0, count).map(({ name, keys }) => (
      <ContextMenuItem key={name}>
        {icon && <StarIcon />}
        {name}
        {shortcuts && <ContextMenuShortcut>{keys}</ContextMenuShortcut>}
      </ContextMenuItem>
    ))
    return (
      <ContextMenu>
        <ContextMenuTrigger className={AREA}>
          Right-click here
        </ContextMenuTrigger>
        <ContextMenuContent className="w-48">
          {label ? (
            <ContextMenuGroup>
              <ContextMenuLabel>Actions</ContextMenuLabel>
              {items}
            </ContextMenuGroup>
          ) : (
            items
          )}
          {values.checkbox && (
            <>
              <ContextMenuSeparator />
              <ContextMenuCheckboxItem defaultChecked>
                Show grid
              </ContextMenuCheckboxItem>
            </>
          )}
          {values.submenu && (
            <ContextMenuSub>
              <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
              <ContextMenuSubContent>
                <ContextMenuItem>Export</ContextMenuItem>
                <ContextMenuItem>Import</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
          )}
          {values.destructive && (
            <>
              <ContextMenuSeparator />
              <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
            </>
          )}
        </ContextMenuContent>
      </ContextMenu>
    )
  },
  code(values) {
    return jsxElement(
      "ContextMenu",
      [],
      [
        jsxElement(
          "ContextMenuTrigger",
          [jsxProp("className", AREA)],
          ["Right-click here"]
        ),
        jsxElement(
          "ContextMenuContent",
          [jsxProp("className", "w-48")],
          menuCode("ContextMenu", values)
        ),
      ]
    )
  },
})
