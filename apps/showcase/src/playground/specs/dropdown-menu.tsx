import { StarIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@amit-kap/glaze/components/dropdown-menu"
import { jsxElement, jsxProp } from "../code"
import { MENU_ITEMS, menuCode } from "../menu"
import { definePlayground } from "../types"

const controls = {
  side: {
    type: "enum",
    label: "Side",
    options: ["top", "right", "bottom", "left"],
    default: "bottom",
  },
  align: {
    type: "enum",
    label: "Align",
    options: ["start", "center", "end"],
    default: "start",
  },
  count: { type: "number", label: "Items", default: 4, min: 2, max: 8 },
  label: { type: "boolean", label: "Group label", default: false },
  icon: { type: "boolean", label: "Icon", default: false },
  shortcuts: { type: "boolean", label: "Shortcuts", default: false },
  checkbox: { type: "boolean", label: "Checkbox item", default: false },
  submenu: { type: "boolean", label: "Submenu", default: false },
  destructive: { type: "boolean", label: "Destructive item", default: false },
} as const

export default definePlayground({
  controls,
  render(values) {
    const { side, align, count, label, icon, shortcuts } = values
    const items = MENU_ITEMS.slice(0, count).map(({ name, keys }) => (
      <DropdownMenuItem key={name}>
        {icon && <StarIcon />}
        {name}
        {shortcuts && <DropdownMenuShortcut>{keys}</DropdownMenuShortcut>}
      </DropdownMenuItem>
    ))
    return (
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          Open menu
        </DropdownMenuTrigger>
        <DropdownMenuContent side={side} align={align} className="w-48">
          {label ? (
            <DropdownMenuGroup>
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              {items}
            </DropdownMenuGroup>
          ) : (
            items
          )}
          {values.checkbox && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem defaultChecked>
                Show grid
              </DropdownMenuCheckboxItem>
            </>
          )}
          {values.submenu && (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem>Export</DropdownMenuItem>
                <DropdownMenuItem>Import</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          )}
          {values.destructive && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  },
  code(values) {
    const { side, align } = values
    return jsxElement(
      "DropdownMenu",
      [],
      [
        jsxElement(
          "DropdownMenuTrigger",
          ['render={<Button variant="outline" />}'],
          ["Open menu"]
        ),
        jsxElement(
          "DropdownMenuContent",
          [
            ...(side === "bottom" ? [] : [jsxProp("side", side)]),
            ...(align === "start" ? [] : [jsxProp("align", align)]),
            jsxProp("className", "w-48"),
          ],
          menuCode("DropdownMenu", values)
        ),
      ]
    )
  },
})
