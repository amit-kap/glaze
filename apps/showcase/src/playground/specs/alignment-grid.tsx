import * as React from "react"

import {
  AlignmentGrid,
  type AlignmentGridProps,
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
  along: {
    type: "enum",
    label: "Along the direction",
    options: ["start", "center", "end", "between", "around", "evenly"],
    names: {
      start: "Start",
      center: "Center",
      end: "End",
      between: "Between",
      around: "Around",
      evenly: "Evenly",
    },
    default: "center",
  },
  across: {
    type: "enum",
    label: "Across it",
    options: ["start", "center", "end", "stretch", "baseline"],
    names: {
      start: "Start",
      center: "Center",
      end: "End",
      stretch: "Stretch",
      baseline: "Baseline",
    },
    default: "center",
  },
  mixed: { type: "boolean", label: "Mixed", default: false },
  fill: { type: "boolean", label: "Fill width", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

type Shown = NonNullable<AlignmentGridProps["value"]>

const JUSTIFY: Record<string, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
}
const ITEMS: Record<string, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
}

// `x` is along the direction in a row and across it in a column.
const toShown = (
  direction: string,
  main: Shown["x"],
  cross: Shown["x"]
): Shown =>
  direction === "row" ? { x: main, y: cross } : { x: cross, y: main }

// The box under the grid lays its blocks out the way the grid says.
function Preview({
  direction,
  along,
  across,
  mixed,
  fill,
  disabled,
}: Values<typeof controls>) {
  // Kept along and across, so a change of direction turns the drawing with it.
  const controlled = mixed ? null : { main: along, cross: across }
  const [value, setValue] = React.useState<{
    main: Shown["x"]
    cross: Shown["x"]
  } | null>(controlled)
  // A control replaces a picked value without remounting the grid, so focus on
  // it stays, as when an app changes the value of the grid in use.
  const key = `${along}-${across}-${mixed}`
  const [from, setFrom] = React.useState(key)
  if (from !== key) {
    setFrom(key)
    setValue(controlled)
  }
  const row = direction === "row"
  const main = value?.main ?? "start"
  const cross = value?.cross ?? "start"
  const stretch = cross === "stretch"
  return (
    <div className="flex w-48 flex-col items-center gap-4">
      <AlignmentGrid
        aria-label="Alignment"
        value={value && toShown(direction, value.main, value.cross)}
        onValueChange={({ x, y }) =>
          setValue(row ? { main: x, cross: y } : { main: y, cross: x })
        }
        direction={direction}
        fill={fill}
        disabled={disabled}
      />
      <div
        aria-hidden="true"
        data-testid="alignment-result"
        className={cn(
          "flex h-32 w-full gap-1 rounded-control border p-2",
          row ? "flex-row" : "flex-col",
          JUSTIFY[main],
          ITEMS[cross]
        )}
      >
        {(stretch
          ? row
            ? ["w-4", "w-8", "w-6"]
            : ["h-4", "h-8", "h-6"]
          : ["size-4", "size-8", "size-6"]
        ).map((size) => (
          <span key={size} className={cn("rounded-item-sm bg-primary", size)} />
        ))}
      </div>
    </div>
  )
}

export default definePlayground({
  controls,
  render(values) {
    return <Preview {...values} />
  },
  code({ direction, along, across, mixed, fill, disabled }) {
    const { x, y } = toShown(direction, along, across)
    // A value beyond the nine points needs the wider type.
    const points = ["start", "center", "end"]
    const type =
      points.includes(x) && points.includes(y)
        ? "AlignmentGridValue"
        : "AlignmentGridShownValue"
    const state = `const [value, setValue] = useState<${type} | null>(${
      mixed ? "null" : `{\n  x: "${x}",\n  y: "${y}",\n}`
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
