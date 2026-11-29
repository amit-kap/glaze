"use client"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@amit-kap/glaze/components/combobox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amit-kap/glaze/components/select"
import { cn } from "@amit-kap/glaze/lib/utils"
import { useMemo } from "react"

/*
 * Font pickers: a searchable font family list and a font weight list, for a text panel.
 * The family picker draws every option in its own typeface and filters as you type. Both
 * show a placeholder when the value is null (a mixed selection). Props in, events out:
 * the caller supplies the families and owns the value.
 */

const FONT_WEIGHTS = [
  { value: 100, label: "Thin" },
  { value: 200, label: "Extra Light" },
  { value: 300, label: "Light" },
  { value: 400, label: "Regular" },
  { value: 500, label: "Medium" },
  { value: 600, label: "Semi Bold" },
  { value: 700, label: "Bold" },
  { value: 800, label: "Extra Bold" },
  { value: 900, label: "Black" },
] as const

const WEIGHT_LABELS: ReadonlyMap<number, string> = new Map(
  FONT_WEIGHTS.map((weight) => [weight.value, weight.label])
)

function weightLabel(weight: number): string {
  return WEIGHT_LABELS.get(weight) ?? String(weight)
}

const TRIGGER_CLASS =
  "flex h-control-sm w-full min-w-0 cursor-default items-center justify-between gap-1.5 rounded-control border border-input bg-(--input-fill) ps-2 pe-1.5 text-body outline-none select-none focus-visible:border-ring disabled:opacity-disabled"

type FontFamilyPickerProps = {
  /** The families to offer, already sorted by the caller. */
  families: readonly string[]
  /** The chosen family, or null for none / a mixed selection. A value that is not in `families` is still shown as the current value. */
  value: string | null
  onValueChange: (family: string) => void
  /** Shown when value is null. Default "Mixed". */
  placeholder?: string
  disabled?: boolean
  "aria-label"?: string
  className?: string
}

function FontFamilyPicker({
  families,
  value,
  onValueChange,
  placeholder = "Mixed",
  disabled,
  "aria-label": ariaLabel = "Font family",
  className,
}: FontFamilyPickerProps) {
  // A current value outside the list is offered too, so it can be shown and marked.
  const items = useMemo(
    () =>
      value !== null && !families.includes(value)
        ? [value, ...families]
        : [...families],
    [families, value]
  )

  return (
    <Combobox
      items={items}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next)
      }}
      disabled={disabled}
      autoHighlight
    >
      <ComboboxTrigger
        data-slot="font-family-picker"
        aria-label={ariaLabel}
        disabled={disabled}
        className={cn(TRIGGER_CLASS, className)}
      >
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-start",
            value === null && "text-muted-foreground"
          )}
        >
          {value ?? placeholder}
        </span>
      </ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput
          showTrigger={false}
          placeholder="Search fonts"
          aria-label="Search fonts"
        />
        <ComboboxEmpty>No fonts found</ComboboxEmpty>
        <ComboboxList>
          {(family: string) => (
            <ComboboxItem
              key={family}
              value={family}
              style={{ fontFamily: family }}
            >
              <span className="truncate">{family}</span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

type FontWeightPickerProps = {
  /** The chosen weight (100 to 900), or null for a mixed selection. */
  value: number | null
  onValueChange: (weight: number) => void
  /** The weights to offer. Default: all nine. */
  weights?: readonly number[]
  /** Shown when value is null. Default "Mixed". */
  placeholder?: string
  disabled?: boolean
  "aria-label"?: string
  className?: string
}

const ALL_WEIGHTS: readonly number[] = FONT_WEIGHTS.map(
  (weight) => weight.value
)

function FontWeightPicker({
  value,
  onValueChange,
  weights = ALL_WEIGHTS,
  placeholder = "Mixed",
  disabled,
  "aria-label": ariaLabel = "Font weight",
  className,
}: FontWeightPickerProps) {
  const items = useMemo(() => {
    const offered =
      value !== null && !weights.includes(value) ? [value, ...weights] : weights
    return offered.map((weight) => ({
      value: weight,
      label: weightLabel(weight),
    }))
  }, [weights, value])

  return (
    <Select
      items={items}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next)
      }}
      disabled={disabled}
    >
      <SelectTrigger
        data-slot="font-weight-picker"
        size="sm"
        aria-label={ariaLabel}
        className={cn("w-full min-w-0", className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {items.map((weight) => (
          <SelectItem key={weight.value} value={weight.value}>
            {weight.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export type { FontFamilyPickerProps, FontWeightPickerProps }
export { FONT_WEIGHTS, FontFamilyPicker, FontWeightPicker }
