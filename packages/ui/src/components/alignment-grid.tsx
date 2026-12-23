"use client"

import { cn } from "@amit-kap/glaze/lib/utils"
import * as React from "react"

/*
 * Alignment grid: a 3x3 pad that picks horizontal and vertical alignment together. It is
 * one radio group with one tab stop; arrow keys move the choice and stop at the edges.
 * The chosen cell shows a small glyph of three bars, drawn for the direction content flows.
 * A value no single cell can stand for (spread, stretch, baseline) is drawn across the cells.
 * No radio is checked then, so the tab stop's description says the value in words.
 */

type AlignmentAxisValue = "start" | "center" | "end"

/** Spreads content out along the direction (space between, around and evenly). */
type AlignmentSpreadValue = "between" | "around" | "evenly"
/** Places content across the direction in a way that is not one of the three points. */
type AlignmentCrossValue = "stretch" | "baseline"

interface AlignmentGridValue {
  x: AlignmentAxisValue
  y: AlignmentAxisValue
}

/**
 * What the grid can show: a cell, or a spread value on the axis along `direction` (`x` in a
 * row, `y` in a column) and `stretch` or `baseline` on the other one.
 */
interface AlignmentGridShownValue {
  x: AlignmentAxisValue | AlignmentSpreadValue | AlignmentCrossValue
  y: AlignmentAxisValue | AlignmentSpreadValue | AlignmentCrossValue
}

interface AlignmentGridProps extends Omit<
  React.ComponentProps<"div">,
  "onChange" | "defaultValue"
> {
  /** The alignment to show, or null when there is none to show (for example a mixed selection). A spread value belongs on the axis along `direction`, and `stretch` or `baseline` on the other; on the wrong axis nothing is drawn. */
  value: AlignmentGridShownValue | null
  /** A cell was picked: always one of the nine points. */
  onValueChange: (value: AlignmentGridValue) => void
  /** Which way content flows. It only changes how the value is drawn: bars stacked for 'column', side by side for 'row'. Default 'row'. */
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

/** The words for the values beyond the points, for screen readers. */
const BEYOND_LABEL: Record<AlignmentSpreadValue | AlignmentCrossValue, string> =
  {
    between: "space between",
    around: "space around",
    evenly: "space evenly",
    stretch: "stretch",
    baseline: "baseline",
  }

function isPoint(value: string | undefined): value is AlignmentAxisValue {
  return AXIS.includes(value as AlignmentAxisValue)
}

type AlignmentMainValue = AlignmentAxisValue | AlignmentSpreadValue
type AlignmentAcrossValue = AlignmentAxisValue | AlignmentCrossValue

function isMain(value: string): value is AlignmentMainValue {
  return isPoint(value) || Object.hasOwn(SPREAD_CLASS, value)
}

function isAcross(value: string): value is AlignmentAcrossValue {
  return isPoint(value) || value === "stretch" || value === "baseline"
}

const SPREAD_CLASS: Record<AlignmentSpreadValue, string> = {
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
}

const ITEMS_CLASS: Record<AlignmentAcrossValue, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "",
}

/** Where the bars sit when they do not fill an axis; no track means all three. */
const COL_CLASS = ["col-start-1", "col-start-2", "col-start-3"]
const ROW_CLASS = ["row-start-1", "row-start-2", "row-start-3"]

/** Bar lengths, shortest to longest, so the glyph reads as aligned content. */
const BAR_LENGTHS_ROW = ["h-1.5", "h-2.5", "h-2"] as const
const BAR_LENGTHS_COLUMN = ["w-1.5", "w-2.5", "w-2"] as const

function Glyph({
  className,
  direction,
  main,
  cross,
}: {
  className?: string
  direction: "row" | "column"
  main: AlignmentMainValue
  cross: AlignmentAcrossValue
}) {
  const isRow = direction === "row"
  const spread = !isPoint(main)
  const stretch = cross === "stretch"
  return (
    <span
      aria-hidden="true"
      data-slot="alignment-grid-glyph"
      className={cn(
        "flex gap-0.5",
        isRow ? "flex-row" : "flex-col",
        ITEMS_CLASS[cross],
        spread ? SPREAD_CLASS[main] : "justify-center",
        // Along the direction: one cell, or the whole side less a margin, so
        // that a baseline's line stops with the bars.
        isRow
          ? spread
            ? "mx-1.5 justify-self-stretch"
            : "w-4"
          : spread
            ? "my-1.5 self-stretch"
            : "h-4",
        // Across it: the same.
        isRow
          ? stretch
            ? "my-1.5 self-stretch"
            : "h-4"
          : stretch
            ? "mx-1.5 justify-self-stretch"
            : "w-4",
        // The bars end on a drawn line, which tells baseline from end.
        cross === "baseline" &&
          (isRow
            ? "items-end border-b border-muted-foreground pb-px"
            : "items-start border-s border-muted-foreground ps-px"),
        className
      )}
    >
      {(isRow ? BAR_LENGTHS_ROW : BAR_LENGTHS_COLUMN).map((length) => (
        <span
          key={length}
          className={cn(
            "shrink-0 rounded-pill bg-primary",
            isRow ? "w-0.5" : "h-0.5",
            !stretch && length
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
  onFocus,
  onBlur,
  ...props
}: AlignmentGridProps) {
  const cellRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const isRow = direction === "row"

  // One tab stop: the chosen cell. An axis with no point falls back to start.
  const focusX = isPoint(value?.x) ? value.x : "start"
  const focusY = isPoint(value?.y) ? value.y : "start"

  // The value read along and across the direction; null when it cannot be drawn.
  const main = value ? (isRow ? value.x : value.y) : null
  const cross = value ? (isRow ? value.y : value.x) : null
  const shown =
    main && cross && isMain(main) && isAcross(cross) ? { main, cross } : null
  // A plain point is drawn in its cell. Anything else is drawn over the cells,
  // in the track it keeps on each axis; baseline sits in the first one.
  const over = shown && !(isPoint(shown.main) && isPoint(shown.cross))
  const mainTrack =
    over && isPoint(shown.main) ? AXIS.indexOf(shown.main) : null
  const crossTrack = !over
    ? null
    : isPoint(shown.cross)
      ? AXIS.indexOf(shown.cross)
      : shown.cross === "baseline"
        ? 0
        : null
  const col = isRow ? mainTrack : crossTrack
  const row = isRow ? crossTrack : mainTrack

  // A value no radio stands for, in words; worded like the cells' names.
  const description =
    over && value
      ? `Vertical ${
          isPoint(value.y)
            ? Y_LABEL[value.y].toLowerCase()
            : BEYOND_LABEL[value.y]
        }, horizontal ${
          isPoint(value.x) ? X_LABEL[value.x] : BEYOND_LABEL[value.x]
        }`
      : undefined
  const descriptionId = React.useId()

  // A screen reader does not reread a description that changes under focus, so
  // a change while focus is inside the grid is also said by a live region.
  const [within, setWithin] = React.useState(false)
  const [said, setSaid] = React.useState({ description, live: "" })
  if (said.description !== description)
    setSaid({ description, live: within ? (description ?? "") : "" })

  function handleFocus(event: React.FocusEvent<HTMLDivElement>) {
    onFocus?.(event)
    setWithin(true)
  }

  function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
    onBlur?.(event)
    if (event.currentTarget.contains(event.relatedTarget)) return
    setWithin(false)
    setSaid({ description, live: "" })
  }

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
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={cn(
        "relative grid-cols-3 grid-rows-3 rounded-control bg-muted",
        fill ? "grid w-full" : "inline-grid w-fit",
        className
      )}
    >
      {AXIS.flatMap((y, rowIndex) =>
        AXIS.map((x, colIndex) => {
          const covered =
            over &&
            (col === null || col === colIndex) &&
            (row === null || row === rowIndex)
          const selected = value?.x === x && value?.y === y
          const label = `${Y_LABEL[y]} ${X_LABEL[x]}`
          const tabStop = x === focusX && y === focusY
          return (
            <button
              key={`${x}-${y}`}
              ref={(node) => {
                cellRefs.current[rowIndex * 3 + colIndex] = node
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={label}
              aria-describedby={
                tabStop && description ? descriptionId : undefined
              }
              tabIndex={tabStop ? 0 : -1}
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
              {selected && shown && isPoint(shown.main) ? (
                <Glyph
                  direction={direction}
                  main={shown.main}
                  cross={shown.cross}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1 rounded-pill bg-muted-foreground/50 group-hover/cell:bg-muted-foreground",
                    // Under the bars, the dot shows only as the hover hint.
                    covered && "invisible group-hover/cell:visible"
                  )}
                />
              )}
            </button>
          )
        })
      )}
      {over ? (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 place-items-center",
            disabled && "opacity-disabled"
          )}
        >
          <Glyph
            direction={direction}
            main={shown.main}
            cross={shown.cross}
            className={cn(
              col === null ? "col-span-3" : COL_CLASS[col],
              row === null ? "row-span-3" : ROW_CLASS[row]
            )}
          />
        </span>
      ) : null}
      {description ? (
        <span id={descriptionId} hidden>
          {description}
        </span>
      ) : null}
      <span aria-live="polite" aria-atomic="true" className="sr-only">
        {said.live}
      </span>
    </div>
  )
}

export type {
  AlignmentAxisValue,
  AlignmentCrossValue,
  AlignmentGridProps,
  AlignmentGridShownValue,
  AlignmentGridValue,
  AlignmentSpreadValue,
}
export { AlignmentGrid }
