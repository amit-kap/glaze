"use client"

import { ColorPicker } from "@amit-kap/glaze/components/color-picker"
import { ColorSwatch } from "@amit-kap/glaze/components/color-swatch"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@amit-kap/glaze/components/popover"
import {
  formatColor,
  parseColor,
  type ColorFormat,
  type Rgba,
} from "@amit-kap/glaze/lib/color"
import {
  fieldInherited,
  fieldSize,
  fieldSurface,
  fieldWithinState,
} from "@amit-kap/glaze/lib/control-styles"
import {
  HoverActionSlot,
  hasHoverAction,
} from "@amit-kap/glaze/lib/hover-action"
import { cn } from "@amit-kap/glaze/lib/utils"
import * as React from "react"
import { NumberField } from "@amit-kap/glaze/components/number-field"

/*
 * Colour field: one colour in a property row. A swatch that opens the colour picker (with
 * its eyedropper), the hex code as text, and the opacity as a percentage. The hex code is
 * typed without the alpha; opacity has its own field, unless `hideOpacity` says the colour
 * has none.
 *
 * A value the field cannot read as a fixed colour (a variable, `currentColor`) is shown as
 * it is written and can be replaced by picking or typing one.
 *
 * A word after the value (`endAdornment`, such as "Default") says where the value comes
 * from. It takes its room from the text field, so nothing else moves.
 *
 * `format` is the notation of the value the field writes: `#RRGGBB(AA)` in capitals for
 * hex, the CSS function for the rest. The text field always reads and shows hex.
 */

/** How a colour came about: typed, stepped or scrubbed in a field, or picked in the picker. */
type ColorFieldChangeReason = "type" | "step" | "scrub" | "pick"

type ColorFieldProps = Omit<
  React.ComponentProps<"div">,
  "onChange" | "defaultValue"
> & {
  /** Any CSS colour. Null shows the placeholder, for an empty or mixed value. */
  value: string | null
  /** `value` is the colour in `format` (hex is `#RRGGBB` or `#RRGGBBAA`); `color` is the same in numbers. */
  onValueChange: (
    value: string,
    color: Rgba,
    details: { reason: ColorFieldChangeReason }
  ) => void
  /** The interaction is over: the picker closed, the scrub was released, the code was entered. */
  onValueCommitted?: () => void
  /** The notation of the value written to `onValueChange`. Default `"hex"`. */
  format?: ColorFormat
  placeholder?: string
  /**
   * A word or a small icon at the end of the value's box, muted, for example "Default"
   * or "Mixed". It also describes the text field to assistive tech.
   */
  endAdornment?: React.ReactNode
  /**
   * One small icon button, such as Reset, inside the field's frame before `endAdornment`:
   * `<Button variant="ghost" size="icon-xs" aria-label="Reset"><RotateCcwIcon /></Button>`.
   * The field sizes and places it, so it needs no size classes, and keeps its room while
   * it is given. It shows on hover and keyboard focus, always where there is no hover,
   * and not in a disabled field. `false` or null leaves the field as without the prop.
   */
  hoverAction?: React.ReactNode
  /**
   * For colours that are always opaque: leaves out the opacity field and the picker's
   * opacity, and every reported colour is opaque. A translucent `value` is shown as
   * opaque, and showing it reports nothing.
   */
  hideOpacity?: boolean
  disabled?: boolean
  /**
   * Mutes the hex code and the opacity's number: the colour is inherited, not set here.
   * It is only a look, and the field edits as usual, so drop it once the value is the
   * field's own. Colour does not reach a screen reader: also say where the value comes
   * from, for example in `endAdornment`, which describes the text field, in a tooltip or
   * with `aria-describedby`, which goes to the text field and the opacity field.
   */
  inherited?: boolean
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
  format = "hex",
  placeholder,
  endAdornment,
  hoverAction,
  hideOpacity = false,
  disabled = false,
  inherited = false,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  "aria-label": ariaLabel,
  ...props
}: ColorFieldProps) {
  const color = value === null ? null : parseColor(value)
  // The colour as the field and its picker draw it.
  const drawn = color && hideOpacity ? { ...color, a: 1 } : color
  const shown = color ? hexDigits(color) : (value ?? "")
  // The text being typed, until it is entered. Null means the field shows the value.
  const [draft, setDraft] = React.useState<string | null>(null)
  const endId = React.useId()
  const hasAction = hasHoverAction(hoverAction)
  // `false` too, so `inherited && "Default"` leaves no empty slot.
  const hasEnd =
    endAdornment != null &&
    typeof endAdornment !== "boolean" &&
    endAdornment !== ""

  const emit = (next: Rgba, reason: ColorFieldChangeReason) =>
    onValueChange(
      format === "hex"
        ? formatColor(next, "hex").toUpperCase()
        : formatColor(next, format),
      next,
      { reason }
    )

  const enter = (text: string) => {
    setDraft(null)
    const next = readHex(text, drawn?.a ?? 1)
    // The same code is still a change where it takes a translucent value's alpha away.
    if (!next || (hexDigits(next) === shown && next.a === (color?.a ?? 1)))
      return
    emit(next, "type")
    onValueCommitted?.()
  }

  return (
    <div
      {...props}
      data-slot="color-field"
      data-inherited={inherited ? "" : undefined}
      className={cn(
        "flex min-w-0 items-center gap-1",
        hasAction && "group/hover-action",
        inherited && fieldInherited,
        className
      )}
    >
      <div
        data-slot="color-field-group"
        className={cn(
          fieldSurface,
          fieldSize.xs,
          "flex min-w-0 flex-1 items-center",
          fieldWithinState
        )}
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
              value={
                drawn && hideOpacity
                  ? formatColor(drawn, "rgb")
                  : (value ?? "transparent")
              }
              size="xs"
              className="rounded-item-sm"
            />
          </PopoverTrigger>
          {/* One width in every notation, the one hex takes, and never wider than the screen. */}
          <PopoverContent
            align="start"
            side="left"
            className="w-69 max-w-[calc(100vw-(--spacing(4)))] p-2"
          >
            <ColorPicker
              // As the picker writes it, or it would take its own change for
              // an outside one and lose the hue on a grey.
              value={drawn ? formatColor(drawn, format) : "#000000"}
              defaultFormat={format}
              hideOpacity={hideOpacity}
              onValueChange={(_text, next) => emit(next, "pick")}
            />
          </PopoverContent>
        </Popover>
        <input
          data-slot="color-field-input"
          aria-label={ariaLabel}
          spellCheck={false}
          disabled={disabled}
          aria-invalid={ariaInvalid}
          aria-describedby={
            [hasEnd && endId, describedBy].filter(Boolean).join(" ") ||
            undefined
          }
          placeholder={placeholder}
          value={draft ?? shown}
          // A colour reads left to right in any language, so a long one shows its start.
          // Empty, the placeholder keeps the page's direction.
          dir={(draft ?? shown) ? "ltr" : undefined}
          // A value that fits stays on the side the field around it starts from.
          className="h-full min-w-0 flex-1 bg-transparent px-1.5 [text-align:-webkit-match-parent] text-caption tabular-nums outline-none placeholder:text-muted-foreground supports-[text-align:match-parent]:[text-align:match-parent]"
          onFocus={(event) => {
            event.currentTarget.select()
            // Focus by script, as a focus trap does, scrolls to the caret at the end.
            event.currentTarget.scrollLeft = 0
          }}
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
        {hasAction ? (
          <HoverActionSlot
            data-slot="color-field-action"
            xs
            // The opacity field is disabled without a colour; the action follows the code.
            className="group-has-[[data-slot=color-field-input]:disabled]/hover-action:invisible last:me-px"
          >
            {hoverAction}
          </HoverActionSlot>
        ) : null}
        {hasEnd ? (
          <span
            id={endId}
            data-slot="color-field-end"
            // At most half the box, so a long word never hides the value.
            className="max-w-1/2 shrink-0 truncate pe-1.5 text-caption text-muted-foreground select-none [&_svg:not([class*='size-'])]:size-(--icon-size)"
          >
            {endAdornment}
          </span>
        ) : null}
      </div>
      {hideOpacity ? null : (
        <NumberField
          size="xs"
          data-slot="color-field-opacity"
          aria-label={`${ariaLabel}: opacity`}
          // The number takes this field's colour, a caller's own included.
          className="w-16 shrink-0 text-inherit"
          inherited={inherited}
          unit="%"
          min={0}
          max={100}
          aria-describedby={describedBy}
          aria-invalid={ariaInvalid}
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
