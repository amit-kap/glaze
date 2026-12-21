import { StarIcon } from "lucide-react"

import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@amit-kap/glaze/components/menubar"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const MENUS = [
  ["File", ["New", "Open", "Save", "Print", "Share", "Export"]],
  ["Edit", ["Undo", "Redo", "Cut", "Copy", "Paste", "Find"]],
  ["View", ["Zoom in", "Zoom out", "Reset", "Sidebar", "Toolbar", "Reload"]],
  ["Window", ["Minimize", "Maximize", "Tile", "Move", "Center", "Close"]],
  ["Help", ["Docs", "Guides", "Shortcuts", "Changelog", "Support", "About"]],
] as const

const KEYS = ["⌘1", "⌘2", "⌘3", "⌘4", "⌘5", "⌘6"]

const controls = {
  menus: { type: "number", label: "Menus", default: 3, min: 2, max: 5 },
  count: { type: "number", label: "Items", default: 3, min: 2, max: 6 },
  icon: { type: "boolean", label: "Icon", default: false },
  shortcuts: { type: "boolean", label: "Shortcuts", default: false },
  destructive: { type: "boolean", label: "Destructive item", default: false },
} as const

const menusOf = ({ menus, count }: Values<typeof controls>) =>
  MENUS.slice(0, menus).map(([title, items]) => ({
    title,
    items: items.slice(0, count),
  }))

export default definePlayground({
  controls,
  render(values) {
    const { icon, shortcuts, destructive } = values
    return (
      <Menubar>
        {menusOf(values).map(({ title, items }) => (
          <MenubarMenu key={title}>
            <MenubarTrigger>{title}</MenubarTrigger>
            <MenubarContent className="w-48">
              {items.map((name, index) => (
                <MenubarItem key={name}>
                  {icon && <StarIcon />}
                  {name}
                  {shortcuts && (
                    <MenubarShortcut>{KEYS[index]}</MenubarShortcut>
                  )}
                </MenubarItem>
              ))}
              {destructive && (
                <>
                  <MenubarSeparator />
                  <MenubarItem variant="destructive">Delete</MenubarItem>
                </>
              )}
            </MenubarContent>
          </MenubarMenu>
        ))}
      </Menubar>
    )
  },
  code(values) {
    const { icon, shortcuts, destructive } = values
    return jsxElement(
      "Menubar",
      [],
      menusOf(values).map(({ title, items }) =>
        jsxElement(
          "MenubarMenu",
          [],
          [
            jsxElement("MenubarTrigger", [], [title]),
            jsxElement(
              "MenubarContent",
              [jsxProp("className", "w-48")],
              [
                ...items.map((name, index) =>
                  jsxElement(
                    "MenubarItem",
                    [],
                    [
                      ...(icon ? ["<StarIcon />"] : []),
                      name,
                      ...(shortcuts
                        ? [jsxElement("MenubarShortcut", [], [KEYS[index]])]
                        : []),
                    ]
                  )
                ),
                ...(destructive
                  ? [
                      "<MenubarSeparator />",
                      jsxElement(
                        "MenubarItem",
                        [jsxProp("variant", "destructive")],
                        ["Delete"]
                      ),
                    ]
                  : []),
              ]
            ),
          ]
        )
      )
    )
  },
})
