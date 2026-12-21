import * as React from "react"

import {
  AlignmentGrid,
  type AlignmentGridValue,
} from "@amit-kap/glaze/components/alignment-grid"
import { cn } from "@amit-kap/glaze/lib/utils"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  direction: {
    type: "enum",
    label: "Direction",
    options: ["row", "column"],
    names: { row: "Row", column: "Column" },
    default: "row",
  },
  mixed: { type: "boolean", label: "Mixed", default: false },
  fill: { type: "boolean", label: "Fill width", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

const JUSTIFY = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
}
const ITEMS = { start: "items-start", center: "items-center", end: "items-end" }

// The box under the grid lays its blocks out the way the grid says.
function Preview({
  direction,
  mixed,
  fill,
  disabled,
}: Values<typeof controls>) {
  const [value, setValue] = React.useState<AlignmentGridValue | null>(
    mixed ? null : { x: "center", y: "center" }
  )
  const row = direction === "row"
  const x = value?.x ?? "start"
  const y = value?.y ?? "start"
  return (
    <div className="flex w-48 flex-col items-center gap-4">
      <AlignmentGrid
        aria-label="Alignment"
        value={value}
        onValueChange={setValue}
        direction={direction}
        fill={fill}
        disabled={disabled}
      />
      <div
        aria-hidden="true"
        data-testid="alignment-result"
        className={cn(
          "flex h-32 w-full gap-1 rounded-control border p-2",
          row
            ? ["flex-row", JUSTIFY[x], ITEMS[y]]
            : ["flex-col", JUSTIFY[y], ITEMS[x]]
        )}
      >
        {["size-4", "size-8", "size-6"].map((size) => (
          <span key={size} className={cn("rounded-item-sm bg-primary", size)} />
        ))}
      </div>
    </div>
  )
}

export default definePlayground({
  controls,
  render(values) {
    return <Preview key={String(values.mixed)} {...values} />
  },
  code({ direction, mixed, fill, disabled }) {
    const state = `const [value, setValue] = useState<AlignmentGridValue | null>(${
      mixed ? "null" : '{\n  x: "center",\n  y: "center",\n}'
    })`
    const grid = jsxElement(
      "AlignmentGrid",
      [
        jsxProp("aria-label", "Alignment"),
        "value={value}",
        "onValueChange={setValue}",
        ...(direction === "row" ? [] : [jsxProp("direction", direction)]),
        ...(fill ? ["fill"] : []),
        ...(disabled ? ["disabled"] : []),
      ],
      []
    )
    return `${state}\n\n${grid}`
  },
})
