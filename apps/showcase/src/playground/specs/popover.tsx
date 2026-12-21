import { Button } from "@amit-kap/glaze/components/button"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@amit-kap/glaze/components/popover"
import { jsxElement, jsxProp, jsxText } from "../code"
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
    default: "center",
  },
  title: { type: "text", label: "Title", default: "Dimensions" },
  description: {
    type: "text",
    label: "Description",
    default: "Set the dimensions for the layer.",
    multiline: true,
  },
  hover: { type: "boolean", label: "Open on hover", default: false },
} as const

export default definePlayground({
  controls,
  render({ side, align, title, description, hover }) {
    return (
      <Popover>
        <PopoverTrigger
          openOnHover={hover}
          render={<Button variant="outline" />}
        >
          Open popover
        </PopoverTrigger>
        <PopoverContent side={side} align={align}>
          <PopoverHeader>
            <PopoverTitle>{title}</PopoverTitle>
            <PopoverDescription>{description}</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    )
  },
  code({ side, align, title, description, hover }) {
    return jsxElement(
      "Popover",
      [],
      [
        jsxElement(
          "PopoverTrigger",
          [
            ...(hover ? ["openOnHover"] : []),
            'render={<Button variant="outline" />}',
          ],
          ["Open popover"]
        ),
        jsxElement(
          "PopoverContent",
          [
            ...(side === "bottom" ? [] : [jsxProp("side", side)]),
            ...(align === "center" ? [] : [jsxProp("align", align)]),
          ],
          [
            jsxElement(
              "PopoverHeader",
              [],
              [
                jsxElement("PopoverTitle", [], [jsxText(title)]),
                jsxElement("PopoverDescription", [], [jsxText(description)]),
              ]
            ),
          ]
        ),
      ]
    )
  },
})
