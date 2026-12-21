import { ScrollArea } from "@amit-kap/glaze/components/scroll-area"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const controls = {
  orientation: {
    type: "enum",
    label: "Scrolls",
    options: ["vertical", "horizontal", "both"],
    names: { vertical: "Down", horizontal: "Across", both: "Both" },
    default: "vertical",
  },
  count: { type: "number", label: "Items", default: 20, min: 2, max: 30 },
  border: { type: "boolean", label: "Border", default: true },
} as const

const LINE = {
  vertical: "py-1",
  horizontal: "rounded-pill bg-muted px-3 py-1",
  both: "py-1 whitespace-nowrap",
}
const LIST = {
  vertical: "p-3",
  horizontal: "flex w-max gap-3 p-3",
  both: "w-160 p-3",
}

export default definePlayground({
  controls,
  render({ orientation, count, border }) {
    return (
      <ScrollArea
        orientation={orientation}
        className={
          border
            ? "h-64 w-full max-w-sm rounded-item border"
            : "h-64 w-full max-w-sm"
        }
      >
        <div className={LIST[orientation]}>
          {Array.from({ length: count }, (_, index) => (
            <div key={index} className={LINE[orientation]}>
              {orientation === "both"
                ? `Release ${index + 1}, with a long note that runs past the right edge of the area`
                : `Release ${index + 1}`}
            </div>
          ))}
        </div>
      </ScrollArea>
    )
  },
  code({ orientation, border }) {
    return jsxElement(
      "ScrollArea",
      [
        ...(orientation === "vertical"
          ? []
          : [jsxProp("orientation", orientation)]),
        jsxProp("className", border ? "h-64 rounded-item border" : "h-64"),
      ],
      [
        jsxElement(
          "div",
          [jsxProp("className", LIST[orientation])],
          [
            `{releases.map((release) => (\n  ${jsxElement(
              "div",
              ["key={release}", jsxProp("className", LINE[orientation])],
              ["{release}"]
            ).replaceAll("\n", "\n  ")}\n))}`,
          ]
        ),
      ]
    )
  },
})
