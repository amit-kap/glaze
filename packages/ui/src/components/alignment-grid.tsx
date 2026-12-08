"use client"

import { cn } from "@amit-kap/glaze/lib/utils"
import * as React from "react"

/*
 * Alignment grid: a 3x3 pad that picks horizontal and vertical alignment together. It is
 * one radio group with one tab stop; arrow keys move the choice and stop at the edges.
 * The chosen cell shows a small glyph of three bars, drawn for the direction content flows.
 */

type AlignmentAxisValue = "start" | "center" | "end"

interface AlignmentGridValue {
  x: AlignmentAxisValue
  y: AlignmentAxisValue
}

interface AlignmentGridProps extends Omit<
  React.ComponentProps<"div">,
  "onChange" | "defaultValue"
> {
  /** The chosen cell, or null when no cell is chosen (for example a mixed selection, or an alignment the grid cannot show such as space-between). */
  value: AlignmentGridValue | null
  onValueChange: (value: AlignmentGridValue) => void
  /** Which way content flows. It only changes how the chosen cell is drawn: bars stacked for 'column', side by side for 'row'. Default 'row'. */
  direction?: "row" | "column"
  disabled?: boolean
  /** Fills the width of its container, the cells sharing it equally. Default: 72px square. */
  fill?: boolean
  "aria-label": string
}

const AXIS: readonly AlignmentAxisValue[] = ["start", "center", "end"]

const Y_LABEL: Record<AlignmentAxisValue, string> = {
  start: "Top",
  center: "Middle",
  end: "Bottom",
}
const X_LABEL: Record<AlignmentAxisValue, string> = {
  start: "left",
  center: "centre",
  end: "right",
}

const ITEMS_CLASS: Record<AlignmentAxisValue, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
}

/** Bar lengths, shortest to longest, so the glyph reads as aligned content. */
const BAR_LENGTHS_ROW = ["h-1.5", "h-2.5", "h-2"] as const
const BAR_LENGTHS_COLUMN = ["w-1.5", "w-2.5", "w-2"] as const

function Glyph({
  direction,
  x,
  y,
}: {
  direction: "row" | "column"
  x: AlignmentAxisValue
  y: AlignmentAxisValue
}) {
  const isRow = direction === "row"
  return (
    <span
      aria-hidden="true"
      data-slot="alignment-grid-glyph"
      className={cn(
        "flex size-4 gap-0.5",
        isRow ? "flex-row" : "flex-col",
        isRow ? ITEMS_CLASS[y] : ITEMS_CLASS[x],
        "justify-center"
      )}
    >
      {(isRow ? BAR_LENGTHS_ROW : BAR_LENGTHS_COLUMN).map((length) => (
        <span
          key={length}
          className={cn(
            "shrink-0 rounded-pill bg-primary",
            isRow ? "w-0.5" : "h-0.5",
            length
          )}
        />
      ))}
    </span>
  )
}

function AlignmentGrid({
  className,
  value,
  onValueChange,
  direction = "row",
  disabled = false,
  fill = false,
  onKeyDown,
  ...props
}: AlignmentGridProps) {
  const cellRefs = React.useRef<(HTMLButtonElement | null)[]>([])

  // One tab stop: the chosen cell, or the first when nothing is chosen.
  const focusX = value?.x ?? "start"
  const focusY = value?.y ?? "start"

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || disabled) return
    const dx =
      event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0
    const dy = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0
    if (dx === 0 && dy === 0) return
    event.preventDefault()
    const col = Math.min(2, Math.max(0, AXIS.indexOf(focusX) + dx))
    const row = Math.min(2, Math.max(0, AXIS.indexOf(focusY) + dy))
    const next = {
      x: AXIS[col] as AlignmentAxisValue,
      y: AXIS[row] as AlignmentAxisValue,
    }
    cellRefs.current[row * 3 + col]?.focus()
    if (next.x !== value?.x || next.y !== value?.y) onValueChange(next)
  }

  return (
    <div
      role="radiogroup"
      aria-disabled={disabled || undefined}
      {...props}
      data-slot="alignment-grid"
      data-fill={fill ? "true" : undefined}
      onKeyDown={handleKeyDown}
      className={cn(
        "grid-cols-3 grid-rows-3 rounded-control bg-muted",
        fill ? "grid w-full" : "inline-grid w-fit",
        className
      )}
    >
      {AXIS.flatMap((y, row) =>
        AXIS.map((x, col) => {
          const selected = value?.x === x && value?.y === y
          const label = `${Y_LABEL[y]} ${X_LABEL[x]}`
          return (
            <button
              key={`${x}-${y}`}
              ref={(node) => {
                cellRefs.current[row * 3 + col] = node
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={label}
              tabIndex={x === focusX && y === focusY ? 0 : -1}
              disabled={disabled}
              data-slot="alignment-grid-cell"
              data-x={x}
              data-y={y}
              data-selected={selected ? "true" : undefined}
              onClick={() => onValueChange({ x, y })}
              className={cn(
                "group/cell flex h-6 cursor-default items-center justify-center rounded-item-sm outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-disabled",
                fill ? "w-full" : "w-6"
              )}
            >
              {selected ? (
                <Glyph direction={direction} x={x} y={y} />
              ) : (
                <span
                  aria-hidden="true"
                  className="size-1 rounded-pill bg-muted-foreground/50 group-hover/cell:bg-muted-foreground"
                />
              )}
            </button>
          )
        })
      )}
    </div>
  )
}

export type { AlignmentAxisValue, AlignmentGridProps, AlignmentGridValue }
export { AlignmentGrid }
