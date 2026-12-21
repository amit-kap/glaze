import { Skeleton } from "@amit-kap/glaze/components/skeleton"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  layout: {
    type: "enum",
    label: "Layout",
    options: ["lines", "avatar", "card"],
    names: { lines: "Text", avatar: "Avatar", card: "Card" },
    default: "lines",
  },
  count: { type: "number", label: "Lines", default: 3, min: 1, max: 6 },
} as const

// The boxes of each layout, by their classes. The last line is shorter.
function shapes({ layout, count }: Values<typeof controls>) {
  const lines = Array.from({ length: count }, (_, index) =>
    index && index === count - 1 ? "h-4 w-2/3" : "h-4 w-full"
  )
  return {
    round: layout === "avatar" ? "size-12 shrink-0 rounded-pill" : null,
    block: layout === "card" ? "h-32 w-full rounded-container" : null,
    lines,
    wrap: layout === "avatar" ? "items-center gap-4" : "flex-col gap-4",
  }
}

export default definePlayground({
  controls,
  render(values) {
    const { round, block, lines, wrap } = shapes(values)
    return (
      <div className={`flex w-full max-w-80 ${wrap}`}>
        {round && <Skeleton className={round} />}
        {block && <Skeleton className={block} />}
        <div className="flex w-full flex-col gap-2">
          {lines.map((line, index) => (
            <Skeleton key={index} className={line} />
          ))}
        </div>
      </div>
    )
  },
  code(values) {
    const { round, block, lines, wrap } = shapes(values)
    const box = (className: string) =>
      jsxElement("Skeleton", [jsxProp("className", className)], [])
    return jsxElement(
      "div",
      [jsxProp("className", `flex w-full max-w-80 ${wrap}`)],
      [
        ...(round ? [box(round)] : []),
        ...(block ? [box(block)] : []),
        jsxElement(
          "div",
          [jsxProp("className", "flex w-full flex-col gap-2")],
          lines.map(box)
        ),
      ]
    )
  },
})
