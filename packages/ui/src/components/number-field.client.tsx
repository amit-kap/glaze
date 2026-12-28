"use client"

import { numberFieldVariants } from "@amit-kap/glaze/components/number-field.shared"
import { fieldInherited } from "@amit-kap/glaze/lib/control-styles"
import {
  HoverActionSlot,
  hasHoverAction,
} from "@amit-kap/glaze/lib/hover-action"
import { cn } from "@amit-kap/glaze/lib/utils"
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field"
import { type VariantProps } from "class-variance-authority"
import * as React from "react"

/*
 * Number field: a number that is typed, stepped with the arrow keys (Shift for the large
 * step, Alt for the small one) or scrubbed by dragging its label. Made for dense property
 * panels: the label sits inside the field and is the scrub handle, and a unit can follow
 * the number.
 *
 * A typed value is reported once, on Enter or when the field loses focus; Escape puts the
 * old value back, selected, and keeps the focus. Leaving without an edit reports nothing.
 * Steps and scrubs are reported as they happen, and `onValueCommitted` says when the
 * interaction is over, so a caller can treat a whole scrub as one change.
 * A `measured` value is shown but not set, so typing that same number is reported too.
 *
 * An empty field steps from `stepFrom`. A step or scrub also says how far it moved, as
 * `delta`, for a caller whose one field stands for several values.
 */

/** How a value came about: typed and entered, stepped by a key, or scrubbed with the pointer. */
type NumberFieldChangeReason = "type" | "step" | "scrub"

type NumberFieldChangeDetails = {
  reason: NumberFieldChangeReason
  /**
   * How far a step or scrub moved the number in this call, after `min` and `max`: add it to
   * each of several values. A field with no number and no `stepFrom` has nothing to hold to
   * the limits, so there it is the whole step: hold each value to them yourself. Absent for
   * a typed number, and where `value` is to be set rather than added: an empty field that
   * steps from text not yet entered, or goes to a limit with Home or End without `stepFrom`.
   */
  delta?: number
}

type NumberFieldProps = Omit<
  React.ComponentProps<"div">,
  "onChange" | "defaultValue"
> &
  VariantProps<typeof numberFieldVariants> & {
    /** The number shown. Null shows the placeholder, for an empty or mixed value. */
    value: number | null
    /**
     * In a field kept at null, each call of a step or scrub counts afresh: `value` is
     * `stepFrom`, or 0, moved by that call alone, not a running total. Use `details.delta`.
     */
    onValueChange: (value: number, details: NumberFieldChangeDetails) => void
    /**
     * What an empty field steps and scrubs from, such as the width it is drawn at.
     * Default 0. The placeholder stays until `value` changes. No effect with a value.
     */
    stepFrom?: number
    /**
     * The value is shown but not set, such as the width a layer is drawn at: a typed and
     * entered number is reported even when it equals `value`, so the caller can set it.
     * `onValueCommitted` follows once. A field that is emptied or given text that is not a
     * number then reports nothing. Default false.
     */
    measured?: boolean
    /** The interaction is over: the scrub was released, the key step made, the typed value entered. */
    onValueCommitted?: (value: number | null) => void
    /** Text or an icon at the start of the field. Dragging it scrubs the value. */
    label?: React.ReactNode
    /** Shown after the number, for example `%` or `°`. */
    unit?: React.ReactNode
    /**
     * One small icon button, such as Reset, inside the field's frame before the unit:
     * `<Button variant="ghost" size="icon-xs" aria-label="Reset"><RotateCcwIcon /></Button>`.
     * The field sizes and places it, so it needs no size classes, and keeps its room while
     * it is given. It shows on hover and keyboard focus, always where there is no hover,
     * and not in a disabled field. `false` or null leaves the field as without the prop.
     */
    hoverAction?: React.ReactNode
    placeholder?: string
    min?: number
    max?: number
    /** The arrow keys, and each pixel of a scrub, change the value by this much. Default 1. */
    step?: number
    /** With Shift. Default 10. */
    largeStep?: number
    /** With Alt. Default 0.1. */
    smallStep?: number
    /** How the number is written. Default: no grouping, at most two decimals. */
    format?: Intl.NumberFormatOptions
    disabled?: boolean
    /**
     * Mutes the number: the value is inherited, not set here. It is only a look, and the
     * field edits as usual, so drop it once the value is the field's own. Colour does not
     * reach a screen reader: also say where the value comes from, for example in a tooltip
     * or with `aria-describedby`, which goes to the text field.
     */
    inherited?: boolean
    /** Names the field for assistive tech. The label is often a single letter or an icon. */
    "aria-label": string
  }

const DEFAULT_FORMAT: Intl.NumberFormatOptions = {
  useGrouping: false,
  maximumFractionDigits: 2,
}

// Drops the noise of binary arithmetic: 320 + 0.1 is 320.1.
const exact = (number: number) => Number(number.toPrecision(15))

function decimals(number: number) {
  const [digits = "", exponent = "0"] = String(number).split("e")
  return Math.max(0, (digits.split(".")[1]?.length ?? 0) - Number(exponent))
}

/** How far it is from one number to another, to no more decimals than either has. */
const distance = (from: number, to: number) =>
  Number(
    (to - from).toFixed(Math.min(100, Math.max(decimals(from), decimals(to))))
  )

function NumberField({
  className,
  size,
  value,
  onValueChange,
  onValueCommitted,
  stepFrom,
  measured = false,
  label,
  unit,
  hoverAction,
  placeholder,
  min,
  max,
  step = 1,
  largeStep = 10,
  smallStep = 0.1,
  format = DEFAULT_FORMAT,
  disabled = false,
  inherited = false,
  "aria-describedby": ariaDescribedby,
  "aria-invalid": ariaInvalid,
  "aria-label": ariaLabel,
  ...props
}: NumberFieldProps) {
  // The primitive keeps the text being typed to itself. Starting it afresh is how the
  // shown value is put back after Escape.
  const [revision, setRevision] = React.useState(0)
  const restore = () => setRevision((current) => current + 1)
  // An emptied field needs only another render for the primitive to show the value
  // again. Starting afresh would replace the action as it takes focus or a click.
  const [, redraw] = React.useReducer((count: number) => count + 1, 0)
  const hasAction = hasHoverAction(hoverAction)
  const input = React.useRef<HTMLInputElement>(null)
  // The new input takes the focus of the one it replaces, before anything is painted.
  const refocusing = React.useRef(false)
  React.useLayoutEffect(() => {
    if (!refocusing.current) return
    input.current?.focus({ preventScroll: true })
    refocusing.current = false
  }, [revision])
  const scrubbing = React.useRef(false)
  // What the last step of an empty field came to. The primitive commits its own number.
  const counted = React.useRef<number | null>(null)
  // Whether a number was typed or pasted in this visit, and whether it is reported yet.
  const edited = React.useRef(false)
  const reported = React.useRef(false)

  // The number `by` away, rounded and held to the limits as the primitive does a step.
  const moved = (from: number, by: number) => {
    let next = exact(from + by)
    const digits = format.maximumFractionDigits
    if (digits !== undefined) {
      next = Number(next.toFixed(digits + (format.style === "percent" ? 2 : 0)))
    }
    if (min !== undefined) next = Math.max(min, next)
    return max === undefined ? next : Math.min(max, next)
  }

  return (
    <NumberFieldPrimitive.Root
      key={revision}
      {...props}
      data-slot="number-field"
      data-inherited={inherited ? "" : undefined}
      // The label and unit have colours of their own, so only the number follows.
      className={cn("min-w-0", inherited && fieldInherited, className)}
      value={value}
      min={min}
      max={max}
      step={step}
      largeStep={largeStep}
      smallStep={smallStep}
      format={format}
      // CSS writes decimals with a point, whatever the system language.
      locale="en-US"
      disabled={disabled}
      onValueChange={(next, details) => {
        const { reason } = details
        // Typing is not a value yet: it is one when it is entered, which arrives as a blur.
        if (
          reason === "input-change" ||
          reason === "input-clear" ||
          reason === "input-paste"
        ) {
          if (reason !== "input-clear") edited.current = true
          return
        }
        if (next === null) return
        scrubbing.current = reason === "scrub"
        counted.current = null
        if (reason === "input-blur") {
          // The primitive also rounds an untouched number on leaving: that sets nothing.
          if (!edited.current) {
            details.cancel()
            return
          }
          reported.current = true
          onValueChange(next, { reason: "type" })
          return
        }
        // A step or scrub replaces the typed text.
        edited.current = false
        const change: NumberFieldChangeDetails = {
          reason: reason === "scrub" || reason === "wheel" ? "scrub" : "step",
        }
        let result = next
        if (reason === "keyboard" || reason === "scrub") {
          const event = details.event as KeyboardEvent & PointerEvent
          const toLimit = event.key === "Home" || event.key === "End"
          if (value !== null) {
            change.delta = distance(value, next)
          } else if (toLimit) {
            if (stepFrom !== undefined) change.delta = distance(stepFrom, next)
          } else if (details.direction === undefined) {
            // With no number to step from, the primitive only offers 0: take the step here.
            const amount = event.altKey
              ? smallStep
              : event.shiftKey
                ? largeStep
                : step
            const sign =
              reason === "scrub"
                ? event.movementX
                : event.key === "ArrowUp"
                  ? 1
                  : -1
            const by = exact(sign * amount)
            result = moved(stepFrom ?? 0, by)
            // At a limit already: nothing changes, as with a number.
            if (result === stepFrom) {
              details.cancel()
              return
            }
            change.delta =
              stepFrom === undefined ? by : distance(stepFrom, result)
            counted.current = result
          }
        }
        onValueChange(result, change)
      }}
      onValueCommitted={(next, { reason }) => {
        // An emptied field keeps its value: show it again.
        if (next === null && value !== null) redraw()
        // A scrub leaves the field as it found it: not focused, so the next click selects the number.
        if (scrubbing.current) input.current?.blur()
        scrubbing.current = false
        if (measured) {
          if (reason === "input-clear") return
          if (reason === "input-blur") {
            if (!edited.current) return
            // The primitive says nothing of a number that equals the value.
            if (!reported.current && next !== null) {
              const held = Math.min(
                max ?? Infinity,
                Math.max(min ?? -Infinity, next)
              )
              onValueChange(held, { reason: "type" })
              next = held
            }
          }
        }
        edited.current = false
        reported.current = false
        const committed = next === null ? next : (counted.current ?? next)
        counted.current = null
        onValueCommitted?.(committed)
      }}
    >
      <NumberFieldPrimitive.Group
        data-slot="number-field-group"
        data-size={size ?? "default"}
        // Joined, not merged: `cn` would drop a class from the field as it is without one.
        className={
          hasAction
            ? `${numberFieldVariants({ size })} group/hover-action`
            : numberFieldVariants({ size })
        }
      >
        {label !== undefined && label !== null ? (
          <NumberFieldPrimitive.ScrubArea
            data-slot="number-field-label"
            direction="horizontal"
            // Every pixel counts: the default waits for two, which halves a slow drag.
            pixelSensitivity={1}
            className="flex h-full shrink-0 cursor-ew-resize items-center ps-1.5 text-caption text-muted-foreground select-none group-has-[input:disabled]/number-field:pointer-events-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-(--icon-size)"
          >
            {label}
          </NumberFieldPrimitive.ScrubArea>
        ) : null}
        <NumberFieldPrimitive.Input
          ref={input}
          data-slot="number-field-input"
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedby}
          aria-invalid={ariaInvalid}
          placeholder={placeholder}
          // A number reads left to right in any language, also while it is typed, so
          // only a shown placeholder keeps the page's direction. CSS knows when it is
          // shown; the primitive keeps the typed text to itself.
          // A number that fits stays on the side the field around it starts from.
          className="h-full min-w-0 flex-1 bg-transparent px-1.5 [text-align:-webkit-match-parent] text-body tabular-nums outline-none not-placeholder-shown:[direction:ltr] group-data-[size=xs]/number-field:text-caption placeholder:text-muted-foreground supports-[text-align:match-parent]:[text-align:match-parent]"
          onFocus={(event) => {
            // To the caller the focus never left.
            if (refocusing.current) event.stopPropagation()
            edited.current = false
            reported.current = false
            event.currentTarget.select()
            // Focus by script, as a focus trap does, scrolls to the caret at the end.
            event.currentTarget.scrollLeft = 0
          }}
          onKeyDown={(event) => {
            // These replace the typed text, also at a limit, where nothing is reported.
            if (
              event.key === "ArrowUp" ||
              event.key === "ArrowDown" ||
              (event.key === "Home" && min !== undefined) ||
              (event.key === "End" && max !== undefined)
            ) {
              edited.current = false
            }
            if (event.key === "Enter") {
              event.currentTarget.blur()
            } else if (event.key === "Escape") {
              // Leave without entering what was typed.
              event.preventDefault()
              edited.current = false
              refocusing.current = true
              restore()
            }
          }}
        />
        {hasAction ? (
          <HoverActionSlot
            data-slot="number-field-action"
            xs={size === "xs"}
            // Last in the frame, it keeps off the edge.
            className="group-has-[input:disabled]/hover-action:invisible group-data-[size=default]/number-field:last:me-1 group-data-[size=lg]/number-field:last:me-2 group-data-[size=xs]/number-field:last:me-px"
          >
            {hoverAction}
          </HoverActionSlot>
        ) : null}
        {unit !== undefined && unit !== null ? (
          <span
            data-slot="number-field-unit"
            className="shrink-0 pe-1.5 text-caption text-muted-foreground select-none"
          >
            {unit}
          </span>
        ) : null}
      </NumberFieldPrimitive.Group>
    </NumberFieldPrimitive.Root>
  )
}

export type {
  NumberFieldChangeDetails,
  NumberFieldChangeReason,
  NumberFieldProps,
}
export { NumberField }
