"use client"

import { ColorPicker } from "@amit-kap/glaze/components/color-picker"
import { ColorSwatch } from "@amit-kap/glaze/components/color-swatch"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@amit-kap/glaze/components/popover"
import { formatColor, parseColor, type Rgba } from "@amit-kap/glaze/lib/color"
import { cn } from "@amit-kap/glaze/lib/utils"
import * as React from "react"
import { NumberField } from "@amit-kap/glaze/components/number-field"

/*
 * Colour field: one colour in a property row. A swatch that opens the colour picker (with
 * its eyedropper), the hex code as text, and the opacity as a percentage. The hex code is
 * typed without the alpha; opacity has its own field.
 *
 * A value the field cannot read as a fixed colour (a variable, `currentColor`) is shown as
 * it is written and can be replaced by picking or typing one.
 */

/** How a colour came about: typed, stepped or scrubbed in a field, or picked in the picker. */
type ColorFieldChangeReason = "type" | "step" | "scrub" | "pick"

type ColorFieldProps = Omit<
  React.ComponentProps<"div">,
  "onChange" | "defaultValue"
> & {
  /** Any CSS colour. Null shows the placeholder, for an empty or mixed value. */
  value: string | null
  /** `value` is the colour as `#RRGGBB` or `#RRGGBBAA`; `color` is the same in numbers. */
  onValueChange: (
    value: string,
    color: Rgba,
    details: { reason: ColorFieldChangeReason }
  ) => void
  /** The interaction is over: the picker closed, the scrub was released, the code was entered. */
  onValueCommitted?: () => void
  placeholder?: string
  /** Leaves out the opacity field, for colours that are always opaque. */
  hideOpacity?: boolean
  disabled?: boolean
  /** Names the colour, for example "Fill colour". */
  "aria-label": string
}

function hexDigits(color: Rgba): string {
  return formatColor({ ...color, a: 1 }, "hex")
    .replace("#", "")
    .toUpperCase()
}

/** Reads what was typed as a hex code: 3 or 6 digits, with or without `#`. */
function readHex(text: string, alpha: number): Rgba | null {
  const digits = text.trim().replace(/^#/, "")
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(digits)) return null
  const color = parseColor(`#${digits}`)
  return color ? { ...color, a: alpha } : null
}

function ColorField({
  className,
  value,
  onValueChange,
  onValueCommitted,
  placeholder,
  hideOpacity = false,
  disabled = false,
  "aria-label": ariaLabel,
  ...props
}: ColorFieldProps) {
  const color = value === null ? null : parseColor(value)
  const shown = color ? hexDigits(color) : (value ?? "")
  // The text being typed, until it is entered. Null means the field shows the value.
  const [draft, setDraft] = React.useState<string | null>(null)

  const emit = (next: Rgba, reason: ColorFieldChangeReason) =>
    onValueChange(formatColor(next, "hex").toUpperCase(), next, { reason })

  const enter = (text: string) => {
    setDraft(null)
    const next = readHex(text, color?.a ?? 1)
    if (!next || hexDigits(next) === shown) return
    emit(next, "type")
    onValueCommitted?.()
  }

  return (
    <div
      {...props}
      data-slot="color-field"
      className={cn("flex min-w-0 items-center gap-1", className)}
    >
      <div
        data-slot="color-field-group"
        className="flex h-control-sm min-w-0 flex-1 items-center rounded-control border border-input bg-(--input-fill) transition-colors has-[input:disabled]:opacity-disabled has-[input:focus-visible]:border-ring"
      >
        <Popover
          onOpenChange={(open) => {
            if (!open) onValueCommitted?.()
          }}
        >
          <PopoverTrigger
            data-slot="color-field-swatch"
            aria-label={`${ariaLabel}: open the colour picker`}
            disabled={disabled}
            className="ms-1 flex shrink-0 cursor-default items-center rounded-item-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <ColorSwatch
              value={value ?? "transparent"}
              size="xs"
              className="rounded-item-sm"
            />
          </PopoverTrigger>
          <PopoverContent align="start" side="left" className="w-auto p-2">
            <ColorPicker
              value={color ? formatColor(color, "hex") : "#000000"}
              onValueChange={(_text, next) => emit(next, "pick")}
            />
          </PopoverContent>
        </Popover>
        <input
          data-slot="color-field-input"
          aria-label={ariaLabel}
          spellCheck={false}
          disabled={disabled}
          placeholder={placeholder}
          value={draft ?? shown}
          className="h-full min-w-0 flex-1 bg-transparent px-1.5 text-body tabular-nums outline-none placeholder:text-muted-foreground"
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => setDraft(event.currentTarget.value)}
          onBlur={(event) => {
            if (draft !== null) enter(event.currentTarget.value)
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.currentTarget.blur()
            } else if (event.key === "Escape") {
              // Leave without entering what was typed.
              event.preventDefault()
              setDraft(null)
            }
          }}
        />
      </div>
      {hideOpacity ? null : (
        <NumberField
          data-slot="color-field-opacity"
          aria-label={`${ariaLabel}: opacity`}
          className="w-16 shrink-0"
          unit="%"
          min={0}
          max={100}
          disabled={disabled || color === null}
          value={color ? Math.round(color.a * 100) : null}
          onValueChange={(percent, { reason }) => {
            if (color) emit({ ...color, a: percent / 100 }, reason)
          }}
          onValueCommitted={() => onValueCommitted?.()}
        />
      )}
    </div>
  )
}

export type { ColorFieldChangeReason, ColorFieldProps }
export { ColorField }
