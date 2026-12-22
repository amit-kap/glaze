import * as React from "react"

import { ColorPicker } from "@amit-kap/glaze/components/color-picker"
import { ColorSwatch } from "@amit-kap/glaze/components/color-swatch"
import { ContrastBadge } from "@amit-kap/glaze/components/contrast-badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amit-kap/glaze/components/select"
import {
  formatColor,
  parseColor,
  type ColorFormat,
} from "@amit-kap/glaze/lib/color"

import { SliderField } from "./controls"
import type { Draft } from "./draft"
import { PanelSection } from "./section"
import { SelectorCard } from "./selector-card"
import {
  groups,
  rowOf,
  shownColor,
  surfaceLadder,
  type Color,
  type Group,
  type Mode,
  type Theme,
} from "./theme"

// The colour that does the reading, and the fill it sits on. A badge is only
// shown for pairs that actually meet in the interface.
const pairs: Record<string, [fg: string, bg: string]> = {
  brand: ["brand-ink", "brand"],
  "brand-ink": ["brand-ink", "brand"],
  primary: ["primary-foreground", "primary"],
  "primary-foreground": ["primary-foreground", "primary"],
  background: ["foreground", "background"],
  card: ["foreground", "card"],
  foreground: ["foreground", "background"],
  "muted-foreground": ["muted-foreground", "background"],
}

// The surface step in lightness: none is flat, a tenth is a strong ladder.
const stepRange = { min: 0, max: 0.1, step: 0.005 }

const formats: { value: ColorFormat; label: string }[] = [
  { value: "hex", label: "HEX" },
  { value: "rgb", label: "RGB" },
  { value: "hsl", label: "HSL" },
  { value: "oklch", label: "OKLCH" },
]

const modes: { value: Mode; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
]

// A colour in the notation the tool is set to; text that isn't a colour stays as written.
const readout = (value: string, format: ColorFormat) => {
  const parsed = parseColor(value)
  return parsed ? formatColor(parsed, format) : value
}

/**
 * The Colors tool: one card per colour, grouped by what the colours are for.
 * Each card opens in place, so the picker and the tokens it feeds are always
 * seen together with the value being edited.
 */
export function Colors({
  draft,
  mode,
  onModeChange,
}: {
  draft: Draft
  mode: Mode
  onModeChange: (mode: Mode) => void
}) {
  const { theme, overridden, setColor, resetColor } = draft
  // One notation for the whole tool: every readout and every picker follows it.
  const [format, setFormat] = React.useState<ColorFormat>("oklch")
  // Everything starts closed: the panel is a list of colours first, and one
  // opens only when it's the colour being edited.
  const [open, setOpen] = React.useState<string | null>(null)

  return (
    <div className="flex flex-col">
      <div className="sticky top-0 z-10 flex h-12 shrink-0 items-center justify-between gap-2 bg-sidebar">
        <h2 className="text-title font-medium text-foreground">Colors</h2>
        <div className="flex items-center gap-2">
          <Select
            items={formats}
            value={format}
            onValueChange={(value) => value && setFormat(value as ColorFormat)}
          >
            <SelectTrigger
              size="xs"
              aria-label="Colour format"
              className="bg-background"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {formats.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            items={modes}
            value={mode}
            onValueChange={(value) => value && onModeChange(value as Mode)}
          >
            <SelectTrigger
              size="xs"
              aria-label="Mode being edited"
              className="bg-background"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {modes.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {groups.map((group, index) => (
        <GroupSection
          key={group.id}
          group={group}
          defaultOpen={index === 0}
          mode={mode}
          theme={theme}
          open={open}
          setOpen={setOpen}
          format={format}
          onFormatChange={setFormat}
          overridden={overridden}
          setColor={setColor}
          resetColor={resetColor}
        />
      ))}
    </div>
  )
}

function GroupSection({
  group,
  defaultOpen,
  format,
  onFormatChange,
  mode,
  theme,
  open,
  setOpen,
  overridden,
  setColor,
  resetColor,
}: {
  group: Group
  /** Only the first group opens on load. */
  defaultOpen: boolean
  format: ColorFormat
  onFormatChange: (format: ColorFormat) => void
  mode: Mode
  theme: Theme
  open: string | null
  setOpen: (token: string | null) => void
  overridden: Draft["overridden"]
  setColor: Draft["setColor"]
  resetColor: Draft["resetColor"]
}) {
  const colors = theme[mode]

  return (
    <PanelSection
      title={group.title}
      note={group.note}
      defaultOpen={defaultOpen}
    >
      {group.rows.map((row) => {
        const pair = pairs[row.token]
        const value = colors[row.token]
        const shown = shownColor(value, colors)
        if (row.kind === "number") {
          const step = Number(value) || 0
          return (
            <SelectorCard
              key={row.token}
              label={row.label}
              note={row.note}
              preview={
                <span className="flex gap-1">
                  {surfaceLadder(colors.card, step).map((level, index) => (
                    <ColorSwatch key={index} value={level} size="xs" />
                  ))}
                </span>
              }
              readout={value}
              edited={overridden(mode, row.token)}
              onReset={() => resetColor(mode, row.token)}
              open={open === row.token}
              onOpenChange={(next) => setOpen(next ? row.token : null)}
            >
              <p className="text-caption text-muted-foreground">{row.note}</p>
              <SliderField
                name={row.label}
                label="Lightness"
                hint="OKLab lightness each level adds, from 0 to 1"
                value={step}
                {...stepRange}
                onCommit={(next) =>
                  setColor(mode, row.token, String(+next.toFixed(3)))
                }
              />
            </SelectorCard>
          )
        }
        const dependents = row.feeds.map((token) => ({
          label: rowOf[token]?.label ?? token,
          value: shownColor(colors[token] ?? value, colors),
        }))
        return (
          <SelectorCard
            key={row.token}
            label={row.label}
            note={row.note}
            preview={<ColorSwatch value={shown} size="xs" />}
            readout={readout(shown, format)}
            edited={overridden(mode, row.token)}
            onReset={() => resetColor(mode, row.token)}
            open={open === row.token}
            onOpenChange={(next) => setOpen(next ? row.token : null)}
          >
            <ColorPicker
              value={shown}
              onValueChange={(next: Color) => setColor(mode, row.token, next)}
              card={false}
              compact
              hidePreview
              format={format}
              onFormatChange={onFormatChange}
              accessory={
                pair ? (
                  <ContrastBadge
                    foreground={colors[pair[0]]}
                    background={colors[pair[1]]}
                    className="text-micro"
                  />
                ) : undefined
              }
            />

            {dependents.length > 0 && (
              <ul className="flex w-full flex-col gap-2">
                {dependents.map((dependent) => (
                  <li
                    key={dependent.label}
                    className="flex w-full items-center justify-between gap-2"
                  >
                    <span className="flex min-w-0 items-center gap-1">
                      <ColorSwatch value={dependent.value} size="xs" />
                      <span className="truncate text-caption text-foreground">
                        {dependent.label}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-caption whitespace-nowrap text-muted-foreground">
                      {readout(dependent.value, format)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SelectorCard>
        )
      })}
    </PanelSection>
  )
}
