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
import { FONT_WEIGHTS } from "@amit-kap/glaze/components/font-picker.shared"
import {
  fieldHoverOverAction,
  fieldInherited,
  fieldState,
} from "@amit-kap/glaze/lib/control-styles"
import {
  HoverActionRoom,
  HoverActionTrigger,
  hasHoverAction,
} from "@amit-kap/glaze/lib/hover-action"
import { cn } from "@amit-kap/glaze/lib/utils"
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { useVirtualizer } from "@tanstack/react-virtual"
import * as React from "react"
import {
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"

/*
 * Font pickers: a searchable font family list and a font weight list, for a text panel.
 * The family picker draws every option in its own typeface and filters as you type. Both
 * show a placeholder when the value is null (a mixed selection). Props in, events out:
 * the caller supplies the families and owns the value.
 */

const WEIGHT_LABELS: ReadonlyMap<number, string> = new Map(
  FONT_WEIGHTS.map((weight) => [weight.value, weight.label])
)

function weightLabel(weight: number): string {
  return WEIGHT_LABELS.get(weight) ?? String(weight)
}

const TRIGGER_CLASS = cn(
  "flex h-control-xs w-full min-w-0 cursor-default items-center justify-between gap-1.5 rounded-control border border-input bg-(--input-fill) ps-2 pe-1.5 text-caption transition-colors outline-none select-none",
  fieldState
)

type FontFamilyGroup = {
  /** The group's title, for example "On this Mac". */
  label: string
  /** The families of the group, already sorted by the caller. A family is in one group only. */
  families: readonly string[]
}

type FontFamilyPickerProps = {
  /** The chosen family, or null for none / a mixed selection. A value that is not offered is still shown as the current value. */
  value: string | null
  onValueChange: (family: string) => void
  /** Told when the list opens and closes, for example to refresh the families. The list keeps the families it opened with until it closes. */
  onOpenChange?: (open: boolean) => void
  /** Shown when value is null. Default "Mixed". */
  placeholder?: string
  disabled?: boolean
  /**
   * Mutes the shown value: it is inherited, not set here. It is only a look, and the
   * picker works as usual, so drop it once the value is its own. Colour does not reach a
   * screen reader: also say where the value comes from, for example in a tooltip or with
   * `aria-describedby`.
   */
  inherited?: boolean
  /**
   * One small icon button, such as Reset, inside the field's frame before the chevron:
   * `<Button variant="ghost" size="icon-xs" aria-label="Reset"><RotateCcwIcon /></Button>`.
   * The field sizes and places it, so it needs no size classes, and keeps its room while
   * it is given. It shows on hover and keyboard focus, always where there is no hover,
   * and not in a disabled field. `false` or null leaves the field as without the prop.
   */
  hoverAction?: React.ReactNode
  "aria-label"?: string
  /** Ids of text that describes the picker; it goes to the trigger. */
  "aria-describedby"?: string
  /** With `hoverAction`, the layout classes go to its wrapper, as on `SelectTrigger`. */
  className?: string
} & (
  | {
      /** The families to offer in one list, already sorted by the caller. */
      families: readonly string[]
      groups?: never
    }
  | {
      /** The families to offer in titled groups, in order. A group with no match is not shown. */
      groups: readonly FontFamilyGroup[]
      families?: never
    }
)

/** Base UI's shape for grouped items. The flat list is one group with no title. */
type FamilyItems = { label: string | null; items: readonly string[] }

type FamilyRow =
  { label: string } | { family: string; index: number; afterLabel: boolean }

/** The family's own typeface, with the interface font behind it. */
function previewFont(family: string) {
  return `"${family.replace(/["\\]/g, "")}", var(--font-sans)`
}

function FontFamilyPicker({
  families,
  groups,
  value,
  onValueChange,
  onOpenChange,
  placeholder = "Mixed",
  disabled,
  inherited = false,
  hoverAction,
  "aria-label": ariaLabel = "Font family",
  "aria-describedby": ariaDescribedby,
  className,
}: FontFamilyPickerProps) {
  const offered = useMemo(() => {
    const list: FamilyItems[] = groups
      ? groups.map(({ label, families }) => ({ label, items: families }))
      : [{ label: null, items: families }]
    // A current value outside the list is offered too, so it can be shown and marked.
    return value === null || list.some(({ items }) => items.includes(value))
      ? list
      : [{ label: null, items: [value] }, ...list]
  }, [families, groups, value])
  // Families that arrive while the list is open would move the highlight to another row.
  const [opened, setOpened] = useState<FamilyItems[] | null>(null)
  const reveal = useRef<((index: number) => void) | null>(null)

  return (
    <Combobox
      items={opened ?? offered}
      virtualized
      value={value}
      // The search starts empty. Otherwise it starts as the first value, which
      // filters the closed list and loses a value set from outside.
      defaultInputValue=""
      onValueChange={(next: string | null) => {
        if (next !== null) onValueChange(next)
      }}
      onOpenChange={(open) => {
        setOpened(open ? offered : null)
        onOpenChange?.(open)
      }}
      onItemHighlighted={(_, { reason, index }) => {
        if (reason === "keyboard" && index >= 0) reveal.current?.(index)
      }}
      disabled={disabled}
      loopFocus={false}
      autoHighlight
    >
      <HoverActionTrigger
        action={hoverAction}
        slot="font-family-picker"
        xs
        // The wrapper starts from the trigger's own width, then the caller's.
        className={
          hasHoverAction(hoverAction)
            ? cn("w-full min-w-0", className)
            : className
        }
        hoverClassName={fieldHoverOverAction}
      >
        <ComboboxTrigger
          data-slot="font-family-picker"
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedby}
          disabled={disabled}
          data-inherited={inherited ? "" : undefined}
          className={cn(TRIGGER_CLASS, inherited && fieldInherited)}
        >
          <span
            className={cn(
              "min-w-0 flex-1 truncate text-start",
              value === null && "text-muted-foreground"
            )}
          >
            {value ?? placeholder}
          </span>
          <HoverActionRoom />
        </ComboboxTrigger>
      </HoverActionTrigger>
      <ComboboxContent>
        <ComboboxInput
          showTrigger={false}
          placeholder="Search fonts"
          aria-label="Search fonts"
        />
        <ComboboxEmpty>No fonts found</ComboboxEmpty>
        <FontFamilyList value={value} reveal={reveal} />
      </ComboboxContent>
    </Combobox>
  )
}

/**
 * The open list. Only the rows in view are drawn, so thousands of families,
 * each in its own typeface, open at once. It opens with the current family in
 * the middle.
 */
function FontFamilyList({
  value,
  reveal,
}: {
  value: string | null
  reveal: React.RefObject<((index: number) => void) | null>
}) {
  const filtered = ComboboxPrimitive.useFilteredItems<FamilyItems>()
  const { rows, rowOf } = useMemo(() => {
    const rows: FamilyRow[] = []
    const rowOf: number[] = []
    for (const { label, items } of filtered) {
      if (label !== null) rows.push({ label })
      items.forEach((family, position) => {
        rowOf.push(rows.length)
        rows.push({
          family,
          index: rowOf.length - 1,
          afterLabel: label !== null && position === 0,
        })
      })
    }
    return { rows, rowOf }
  }, [filtered])

  const list = useRef<HTMLDivElement>(null)
  // Every row is one small control tall. The height is read once, from the
  // sizer before it has its full length, so the list knows its whole length.
  const sizer = useRef<HTMLDivElement>(null)
  const [{ rowHeight, padding }, setMeasure] = useState({
    rowHeight: 0,
    padding: 0,
  })
  useLayoutEffect(() => {
    if (!list.current || !sizer.current) return
    setMeasure({
      rowHeight: sizer.current.offsetHeight,
      padding: Number.parseFloat(getComputedStyle(list.current).paddingTop),
    })
  }, [])

  const virtualizer = useVirtualizer({
    count: rows.length,
    enabled: rowHeight > 0,
    estimateSize: () => rowHeight,
    getScrollElement: () => list.current,
    // The rows start after the list's own padding, which stays free at both ends.
    scrollMargin: padding,
    scrollPaddingStart: padding,
    scrollPaddingEnd: padding,
    overscan: 8,
  })

  const opening = useRef(true)
  useLayoutEffect(() => {
    if (rowHeight === 0) return
    const current = rows.findIndex(
      (row) => "family" in row && row.family === value
    )
    if (opening.current && current !== -1) {
      virtualizer.scrollToIndex(current, { align: "center" })
    } else {
      // A new search starts at the top.
      virtualizer.scrollToOffset(0)
    }
    opening.current = false
    // Only when the list opens and when a search changes the rows.
  }, [rowHeight, rows, virtualizer])

  useImperativeHandle(
    reveal,
    () => (index) => {
      const at = rowOf[index]
      if (at === undefined) return
      const row = rows[at]
      // Going up to the first family of a group brings its title into view too.
      const top = "family" in row && row.afterLabel ? at - 1 : at
      const start = virtualizer.scrollOffset ?? 0
      virtualizer.scrollToIndex(padding + top * rowHeight < start ? top : at)
    },
    [padding, rowHeight, rowOf, rows, virtualizer]
  )

  return (
    <ComboboxList ref={list}>
      <div
        ref={sizer}
        role="presentation"
        className="relative h-control-xs w-full"
        style={
          rowHeight > 0 ? { height: virtualizer.getTotalSize() } : undefined
        }
      >
        {virtualizer.getVirtualItems().map(({ index: at, start, size }) => {
          const row = rows[at]
          // `top`, not a transform: the highlight measures where the row is laid out.
          const style = { height: size, top: start - padding }
          return "family" in row ? (
            <ComboboxItem
              key={row.family}
              value={row.family}
              index={row.index}
              aria-setsize={rowOf.length}
              aria-posinset={row.index + 1}
              className="absolute inset-x-0 py-0"
              style={{ ...style, fontFamily: previewFont(row.family) }}
            >
              <span className="truncate">{row.family}</span>
            </ComboboxItem>
          ) : (
            <div
              key={`label:${row.label}`}
              role="presentation"
              data-slot="font-family-group-label"
              className="absolute inset-x-0 flex items-center px-2 text-caption text-muted-foreground"
              style={style}
            >
              {row.label}
            </div>
          )
        })}
      </div>
    </ComboboxList>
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
  /**
   * Mutes the shown value: it is inherited, not set here. It is only a look, and the
   * picker works as usual, so drop it once the value is its own. Colour does not reach a
   * screen reader: also say where the value comes from, for example in a tooltip or with
   * `aria-describedby`.
   */
  inherited?: boolean
  /**
   * One small icon button, such as Reset, inside the field's frame before the chevron:
   * `<Button variant="ghost" size="icon-xs" aria-label="Reset"><RotateCcwIcon /></Button>`.
   * The field sizes and places it, so it needs no size classes, and keeps its room while
   * it is given. It shows on hover and keyboard focus, always where there is no hover,
   * and not in a disabled field. `false` or null leaves the field as without the prop.
   */
  hoverAction?: React.ReactNode
  "aria-label"?: string
  /** Ids of text that describes the picker; it goes to the trigger. */
  "aria-describedby"?: string
  /** With `hoverAction`, the layout classes go to its wrapper, as on `SelectTrigger`. */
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
  inherited = false,
  hoverAction,
  "aria-label": ariaLabel = "Font weight",
  "aria-describedby": ariaDescribedby,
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
        size="xs"
        inherited={inherited}
        hoverAction={hoverAction}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedby}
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

export type { FontFamilyGroup, FontFamilyPickerProps, FontWeightPickerProps }
export { FontFamilyPicker, FontWeightPicker }
