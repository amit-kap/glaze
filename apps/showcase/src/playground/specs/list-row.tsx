import * as React from "react"
import { MoreHorizontalIcon, StarIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import {
  ListRow,
  ListRowActions,
  ListRowIcon,
  ListRowLabel,
} from "@amit-kap/glaze/components/list-row"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Value, type Values } from "../types"

const PAGES = [
  "Cover",
  "Pricing",
  "Contact",
  "About",
  "Blog",
  "Careers",
  "Docs",
  "Legal",
]

const controls = {
  hover: {
    type: "enum",
    label: "Hover",
    options: ["tint", "solid"],
    default: "tint",
  },
  count: { type: "number", label: "Rows", default: 4, min: 2, max: 8 },
  icon: { type: "boolean", label: "Icon", default: true },
  selected: { type: "boolean", label: "Selection", default: true },
  actions: { type: "boolean", label: "Actions", default: false },
  reveal: {
    type: "boolean",
    label: "Reveal on hover",
    default: true,
    when: (values: Record<string, Value>) => values.actions as boolean,
  },
} as const

// A click moves the selection. A row with its own buttons stays a div.
function Preview(values: Values<typeof controls>) {
  const { hover, count, icon, selected, actions, reveal } = values
  const [current, setCurrent] = React.useState(1)
  return (
    <ul className="flex w-full max-w-56 flex-col gap-1">
      {PAGES.slice(0, count).map((name, index) => (
        <li key={name}>
          <ListRow
            hover={hover}
            selected={selected && index === current}
            render={actions ? undefined : <button type="button" />}
            onClick={() => setCurrent(index)}
          >
            {icon && (
              <ListRowIcon>
                <StarIcon />
              </ListRowIcon>
            )}
            <ListRowLabel>{name}</ListRowLabel>
            {actions && (
              <ListRowActions reveal={reveal}>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`More for ${name}`}
                >
                  <MoreHorizontalIcon />
                </Button>
              </ListRowActions>
            )}
          </ListRow>
        </li>
      ))}
    </ul>
  )
}

export default definePlayground({
  controls,
  render(values) {
    return <Preview {...values} />
  },
  code({ hover, count, icon, selected, actions, reveal }) {
    return PAGES.slice(0, count)
      .map((name, index) =>
        jsxElement(
          "ListRow",
          [
            ...(hover === "tint" ? [] : [jsxProp("hover", hover)]),
            ...(selected && index === 1 ? ["selected"] : []),
            ...(actions ? [] : ['render={<button type="button" />}']),
          ],
          [
            ...(icon ? [jsxElement("ListRowIcon", [], ["<StarIcon />"])] : []),
            jsxElement("ListRowLabel", [], [name]),
            ...(actions
              ? [
                  jsxElement("ListRowActions", reveal ? ["reveal"] : [], [
                    jsxElement(
                      "Button",
                      [
                        jsxProp("variant", "ghost"),
                        jsxProp("size", "icon-xs"),
                        jsxProp("aria-label", `More for ${name}`),
                      ],
                      ["<MoreHorizontalIcon />"]
                    ),
                  ]),
                ]
              : []),
          ]
        )
      )
      .join("\n")
  },
})
