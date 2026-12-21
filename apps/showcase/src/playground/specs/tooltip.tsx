import { Button } from "@amit-kap/glaze/components/button"
import { Kbd } from "@amit-kap/glaze/components/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@amit-kap/glaze/components/tooltip"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground } from "../types"

const controls = {
  side: {
    type: "enum",
    label: "Side",
    options: ["top", "right", "bottom", "left"],
    default: "top",
  },
  align: {
    type: "enum",
    label: "Align",
    options: ["start", "center", "end"],
    default: "center",
  },
  text: { type: "text", label: "Text", default: "Add to library" },
  shortcut: { type: "boolean", label: "Shortcut", default: false },
} as const

export default definePlayground({
  controls,
  render({ side, align, text, shortcut }) {
    return (
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" />}>
          Hover me
        </TooltipTrigger>
        <TooltipContent side={side} align={align}>
          {text}
          {shortcut && <Kbd>⌘L</Kbd>}
        </TooltipContent>
      </Tooltip>
    )
  },
  code({ side, align, text, shortcut }) {
    return jsxElement(
      "Tooltip",
      [],
      [
        jsxElement(
          "TooltipTrigger",
          ['render={<Button variant="outline" />}'],
          ["Hover me"]
        ),
        jsxElement(
          "TooltipContent",
          [
            ...(side === "top" ? [] : [jsxProp("side", side)]),
            ...(align === "center" ? [] : [jsxProp("align", align)]),
          ],
          [jsxText(text), ...(shortcut ? ["<Kbd>⌘L</Kbd>"] : [])]
        ),
      ]
    )
  },
})
