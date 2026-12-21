// The rows the Dropdown Menu and Context Menu playgrounds both show, and the
// code for them.
import { jsxElement, jsxProp } from "./code"

export const MENU_ITEMS = [
  { name: "Cut", keys: "⌘X" },
  { name: "Copy", keys: "⌘C" },
  { name: "Paste", keys: "⌘V" },
  { name: "Duplicate", keys: "⌘D" },
  { name: "Rename", keys: "⌘R" },
  { name: "Share", keys: "⌘S" },
  { name: "Archive", keys: "⌘E" },
  { name: "Print", keys: "⌘P" },
]

export type MenuValues = {
  count: number
  label: boolean
  icon: boolean
  shortcuts: boolean
  checkbox: boolean
  submenu: boolean
  destructive: boolean
}

/** The code inside `<{prefix}Content>`. */
export function menuCode(prefix: string, values: MenuValues) {
  const { count, label, icon, shortcuts, checkbox, submenu } = values
  const items = MENU_ITEMS.slice(0, count).map(({ name, keys }) =>
    jsxElement(
      `${prefix}Item`,
      [],
      icon || shortcuts
        ? [
            ...(icon ? ["<StarIcon />"] : []),
            name,
            ...(shortcuts ? [jsxElement(`${prefix}Shortcut`, [], [keys])] : []),
          ]
        : [name]
    )
  )
  const separator = `<${prefix}Separator />`
  return [
    ...(label
      ? [
          jsxElement(
            `${prefix}Group`,
            [],
            [jsxElement(`${prefix}Label`, [], ["Actions"]), ...items]
          ),
        ]
      : items),
    ...(checkbox
      ? [
          separator,
          jsxElement(
            `${prefix}CheckboxItem`,
            ["defaultChecked"],
            ["Show grid"]
          ),
        ]
      : []),
    ...(submenu
      ? [
          jsxElement(
            `${prefix}Sub`,
            [],
            [
              jsxElement(`${prefix}SubTrigger`, [], ["More"]),
              jsxElement(
                `${prefix}SubContent`,
                [],
                [
                  jsxElement(`${prefix}Item`, [], ["Export"]),
                  jsxElement(`${prefix}Item`, [], ["Import"]),
                ]
              ),
            ]
          ),
        ]
      : []),
    ...(values.destructive
      ? [
          separator,
          jsxElement(
            `${prefix}Item`,
            [jsxProp("variant", "destructive")],
            ["Delete"]
          ),
        ]
      : []),
  ]
}
