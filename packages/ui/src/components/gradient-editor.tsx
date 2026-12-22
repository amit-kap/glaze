"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amit-kap/glaze/components/select"
import { cn } from "@amit-kap/glaze/lib/utils"
import * as React from "react"
import { ColorField } from "@amit-kap/glaze/components/color-field"
import { NumberField } from "@amit-kap/glaze/components/number-field"

/*
 * Gradient editor: the stops and the angle of one gradient, for a fill row in a property
 * panel. A bar shows the stops from left to right, whatever the kind of gradient. Click the
 * bar to add a stop, drag a stop to move it, or use the arrow keys on a focused stop
 * (Shift for 10) and Delete to remove it. Under the bar are the kind and the angle, and the
 * position and colour of the selected stop.
 *
 * Props in, events out: the caller owns the value. A drag or key step is reported as it
 * happens, and `onValueCommitted` says when the interaction is over, so a caller can treat
 * a whole drag as one change.
 */

interface GradientEditorStop {
  /** Any CSS colour. */
  color: string
  /** Where the stop sits, 0 to 100. */
  position: number
}

interface GradientEditorValue {
  kind: "linear" | "radial" | "conic"
  /** Degrees. Used by linear and conic; kept but not shown for radial. */
  angle: number
  /** At least two, kept sorted by position. */
  stops: GradientEditorStop[]
}

/** How a change came about: typed, stepped by a key, scrubbed or dragged, or picked. */
type GradientEditorChangeReason = "type" | "step" | "scrub" | "pick"

type GradientEditorProps = Omit<
  React.ComponentProps<"div">,
  "onChange" | "defaultValue"
> & {
  value: GradientEditorValue
  onValueChange: (
    value: GradientEditorValue,
    details: { reason: GradientEditorChangeReason }
  ) => void
  /** The interaction is over: a stop was let go, a picker closed, a number was entered. */
  onValueCommitted?: () => void
  disabled?: boolean
  /** Names the gradient, for example "Fill gradient". */
  "aria-label": string
}

const KINDS = [
  { value: "linear", label: "Linear" },
  { value: "radial", label: "Radial" },
  { value: "conic", label: "Conic" },
] as const

function stopList(stops: readonly GradientEditorStop[]): string {
  return stops.map((stop) => `${stop.color} ${stop.position}%`).join(", ")
}

/** The CSS for a gradient. */
function gradientCss(value: GradientEditorValue): string {
  const list = stopList(value.stops)
  if (value.kind === "radial") return `radial-gradient(${list})`
  if (value.kind === "conic")
    return `conic-gradient(from ${value.angle}deg, ${list})`
  return `linear-gradient(${value.angle}deg, ${list})`
}

function clampPosition(position: number): number {
  return Math.min(100, Math.max(0, position))
}

/** A stop with the key of its handle. */
interface KeyedStop {
  key: number
  stop: GradientEditorStop
}

// How a stop is recognised in a new value, the surest way first. The last takes
// whatever is left, in order.
const SAME_STOP: ((a: GradientEditorStop, b: GradientEditorStop) => boolean)[] =
  [
    (a, b) => a.position === b.position && a.color === b.color,
    (a, b) => a.position === b.position,
    (a, b) => a.color === b.color,
    () => true,
  ]

/**
 * Gives each stop the key it had in `known`. It goes by what a stop holds, not by the
 * object, so a caller that rebuilds its stops (from CSS, say) keeps the same handles:
 * a handle that is replaced loses the drag and the focus.
 */
function keyStops(
  stops: readonly GradientEditorStop[],
  known: readonly KeyedStop[]
): KeyedStop[] {
  const free = [...known]
  const keys: (number | undefined)[] = stops.map(() => undefined)
  for (const same of SAME_STOP) {
    stops.forEach((stop, index) => {
      if (keys[index] !== undefined) return
      const at = free.findIndex((entry) => same(entry.stop, stop))
      if (at >= 0) keys[index] = free.splice(at, 1)[0]!.key
    })
  }
  let next = Math.max(0, ...known.map((entry) => entry.key))
  return stops.map((stop, index) => ({ key: keys[index] ?? ++next, stop }))
}

function sameKeyedStops(
  a: readonly KeyedStop[],
  b: readonly KeyedStop[]
): boolean {
  return (
    a.length === b.length &&
    a.every(
      (entry, i) =>
        entry.key === b[i]!.key &&
        entry.stop.color === b[i]!.stop.color &&
        entry.stop.position === b[i]!.stop.position
    )
  )
}

function GradientEditor({
  className,
  value,
  onValueChange,
  onValueCommitted,
  disabled = false,
  "aria-label": ariaLabel,
  ...props
}: GradientEditorProps) {
  const { stops } = value
  const [selectedState, setSelected] = React.useState(0)
  const selected = Math.min(selectedState, stops.length - 1)
  const stop = stops[selected]

  // The stops as last rendered or reported, each with the key of its handle.
  const [known, setKnown] = React.useState(() => keyStops(stops, []))
  const keyed = keyStops(stops, known)
  if (!sameKeyedStops(keyed, known)) setKnown(keyed)

  const trackRef = React.useRef<HTMLDivElement>(null)
  const handleRefs = React.useRef<Record<number, HTMLButtonElement | null>>({})
  // The stop being dragged, by its key, and the pointer that drags it.
  const drag = React.useRef<{ key: number; pointerId: number } | null>(null)
  // A stop to focus once the render that moved it is done.
  const pendingFocus = React.useRef<number | null>(null)

  React.useEffect(() => {
    const key = pendingFocus.current
    if (key !== null) {
      pendingFocus.current = null
      handleRefs.current[key]?.focus()
    }
  })

  // A stop that passes another moves in the DOM, which lets the pointer go.
  React.useLayoutEffect(() => {
    if (!drag.current) return
    const { key, pointerId } = drag.current
    const handle = handleRefs.current[key]
    if (handle && !handle.hasPointerCapture(pointerId)) {
      handle.setPointerCapture(pointerId)
    }
  })

  const emit = (
    next: GradientEditorValue,
    reason: GradientEditorChangeReason
  ) => onValueChange(next, { reason })

  /** Reports new stops, remembering which handle each one belongs to. */
  const emitStops = (next: KeyedStop[], reason: GradientEditorChangeReason) => {
    setKnown(next)
    emit({ ...value, stops: next.map((entry) => entry.stop) }, reason)
  }

  const positionAt = (clientX: number): number => {
    const track = trackRef.current
    const rect = track?.getBoundingClientRect()
    if (!track || !rect || rect.width === 0) return 0
    const rtl = getComputedStyle(track).direction === "rtl"
    const offset = rtl ? rect.right - clientX : clientX - rect.left
    return Math.round(clampPosition((offset / rect.width) * 100))
  }

  /** Changes the stop at `index` and keeps the stops in order. */
  const updateStop = (
    index: number,
    change: Partial<GradientEditorStop>,
    reason: GradientEditorChangeReason
  ) => {
    const changed = keyed[index]
    if (!changed) return
    const next = keyed.map((entry) =>
      entry === changed
        ? { key: entry.key, stop: { ...entry.stop, ...change } }
        : entry
    )
    if (change.position !== undefined) {
      next.sort((a, b) => a.stop.position - b.stop.position)
      setSelected(next.findIndex((entry) => entry.key === changed.key))
    }
    emitStops(next, reason)
  }

  /** Moves the stop at `index` to `position`. */
  const moveStop = (
    index: number,
    position: number,
    reason: GradientEditorChangeReason
  ) => {
    if (stops[index]?.position === position) return
    updateStop(index, { position }, reason)
  }

  const addStop = (position: number) => {
    let nearest = stops[0]
    for (const item of stops) {
      if (
        nearest === undefined ||
        Math.abs(item.position - position) <
          Math.abs(nearest.position - position)
      ) {
        nearest = item
      }
    }
    if (!nearest) return
    const key = Math.max(0, ...keyed.map((entry) => entry.key)) + 1
    const next = [
      ...keyed,
      { key, stop: { color: nearest.color, position } },
    ].sort((a, b) => a.stop.position - b.stop.position)
    setSelected(next.findIndex((entry) => entry.key === key))
    emitStops(next, "type")
    onValueCommitted?.()
  }

  const removeStop = (index: number) => {
    if (stops.length <= 2) return
    const next = keyed.filter((_, i) => i !== index)
    const neighbour = Math.max(0, index - 1)
    setSelected(neighbour)
    pendingFocus.current = next[neighbour]?.key ?? null
    emitStops(next, "type")
    onValueCommitted?.()
  }

  const endDrag = () => {
    if (!drag.current) return
    drag.current = null
    onValueCommitted?.()
  }

  return (
    <div
      {...props}
      data-slot="gradient-editor"
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "flex min-w-0 flex-col gap-2",
        disabled && "opacity-disabled",
        className
      )}
    >
      <div
        ref={trackRef}
        data-slot="gradient-editor-track"
        // Inset by half a handle (size-3), so the handles at 0% and 100% sit
        // inside the editor's edges (within the track's 1px border) instead of
        // overhanging them.
        className="relative mx-1.5 h-control-xs rounded-control border rtl:[--gradient-angle:270deg]"
        style={{
          background: `linear-gradient(var(--gradient-angle, 90deg), ${stopList(stops)})`,
        }}
        onClick={(event) => {
          if (disabled || event.target !== event.currentTarget) return
          addStop(positionAt(event.clientX))
        }}
      >
        {keyed.map(({ key, stop: item }, index) => {
          const isSelected = index === selected
          return (
            <button
              key={key}
              ref={(element) => {
                handleRefs.current[key] = element
              }}
              type="button"
              data-slot="gradient-editor-stop"
              data-index={index}
              data-selected={isSelected ? "true" : undefined}
              aria-label={`Stop ${index + 1} of ${stops.length}, at ${item.position}%`}
              disabled={disabled}
              className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 cursor-default touch-none rounded-item-sm border outline-none focus-visible:ring-2 focus-visible:ring-ring rtl:translate-x-1/2 data-selected:ring-2 data-selected:ring-primary"
              style={{
                insetInlineStart: `${item.position}%`,
                backgroundColor: item.color,
              }}
              onPointerDown={(event) => {
                if (event.button !== 0) return
                event.currentTarget.setPointerCapture(event.pointerId)
                drag.current = { key, pointerId: event.pointerId }
                setSelected(index)
              }}
              onPointerMove={(event) => {
                if (!drag.current) return
                if (!event.currentTarget.hasPointerCapture(event.pointerId))
                  return
                const dragged = drag.current.key
                moveStop(
                  keyed.findIndex((entry) => entry.key === dragged),
                  positionAt(event.clientX),
                  "scrub"
                )
              }}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onFocus={() => setSelected(index)}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                  event.preventDefault()
                  const rtl =
                    getComputedStyle(event.currentTarget.parentElement!)
                      .direction === "rtl"
                  const left = event.key === "ArrowLeft"
                  const amount =
                    (event.shiftKey ? 10 : 1) * (left !== rtl ? -1 : 1)
                  const target = Math.round(
                    clampPosition(item.position + amount)
                  )
                  moveStop(index, target, "step")
                  if (target !== item.position) onValueCommitted?.()
                } else if (
                  event.key === "Delete" ||
                  event.key === "Backspace"
                ) {
                  event.preventDefault()
                  removeStop(index)
                }
              }}
            />
          )
        })}
      </div>

      <div className="flex gap-(--property-row-gap)">
        <Select
          items={KINDS}
          value={value.kind}
          disabled={disabled}
          onValueChange={(next) => {
            if (next === null || next === value.kind) return
            emit({ ...value, kind: next }, "type")
            onValueCommitted?.()
          }}
        >
          <SelectTrigger
            data-slot="gradient-editor-kind"
            size="xs"
            aria-label="Gradient type"
            className="w-full min-w-0 flex-1"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {KINDS.map((kind) => (
              <SelectItem key={kind.value} value={kind.value}>
                {kind.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {value.kind === "radial" ? null : (
          <NumberField
            size="xs"
            data-slot="gradient-editor-angle"
            aria-label="Angle"
            className="w-20 shrink-0"
            unit="°"
            disabled={disabled}
            value={value.angle}
            onValueChange={(angle, { reason }) =>
              emit({ ...value, angle }, reason)
            }
            onValueCommitted={() => onValueCommitted?.()}
          />
        )}
      </div>

      {stop ? (
        <div className="flex gap-(--property-row-gap)">
          <NumberField
            size="xs"
            data-slot="gradient-editor-position"
            aria-label="Stop position"
            className="w-20 shrink-0"
            unit="%"
            min={0}
            max={100}
            disabled={disabled}
            value={stop.position}
            onValueChange={(position, { reason }) =>
              updateStop(selected, { position }, reason)
            }
            onValueCommitted={() => onValueCommitted?.()}
          />
          <ColorField
            aria-label="Stop colour"
            className="flex-1"
            disabled={disabled}
            value={stop.color}
            onValueChange={(color, _rgba, { reason }) =>
              updateStop(selected, { color }, reason)
            }
            onValueCommitted={() => onValueCommitted?.()}
          />
        </div>
      ) : null}
    </div>
  )
}

export type {
  GradientEditorChangeReason,
  GradientEditorProps,
  GradientEditorStop,
  GradientEditorValue,
}
export { GradientEditor, gradientCss }
