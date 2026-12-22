import { ChoiceSelect, NumberField, SettingItem } from "./controls"
import type { Draft } from "./draft"
import type { Mode } from "./theme"
import { PanelSection } from "./section"
import { ShadowItem } from "./shadow-item"
import {
  densityOptions,
  densitySetting,
  isModeShadow,
  shadowChanged,
  shapeChanged,
  shapeFor,
  shapeGroups,
  toCss,
  toPx,
  type Density,
} from "./shape"

// What a pixel field may hold, per token: [min, max, step].
const ranges: Record<string, [number, number, number]> = {
  radius: [0, 32, 1],
  "shape-item": [0, 48, 1],
  "shape-control": [0, 48, 1],
  "shape-floating": [0, 48, 1],
  "shape-container": [0, 48, 1],
  "space-base": [2, 8, 0.5],
  "control-height": [24, 56, 1],
  "icon-stroke": [0.5, 3, 0.25],
  "checker-size": [2, 32, 1],
}

// What each group's numbers are measured in, said under its title.
const units: Record<string, string> = {
  corners: "Values in px.",
  spacing: "Values in px.",
  shadows: "Values in px.",
}

/**
 * The Shape tool: corner radii, the spacing unit and control height, and
 * shadow depth. The three elevations have a value per mode and follow the
 * preview's mode: editing while it shows dark edits the dark shadow. The rest
 * is shared by light and dark.
 */
export function Shape({
  draft,
  mode,
  density,
  onDensityChange,
}: {
  draft: Draft
  mode: Mode
  density: Density
  onDensityChange: (density: Density) => void
}) {
  const { shape, shapeDark, setShape, resetShape } = draft

  return (
    <div className="flex flex-col">
      <div className="sticky top-0 z-10 flex h-12 shrink-0 items-center bg-sidebar">
        <h2 className="text-title font-medium text-foreground">Shape</h2>
      </div>

      {shapeGroups.map((group, index) => (
        <PanelSection
          key={group.id}
          title={group.title}
          note={[group.note, units[group.id]].filter(Boolean).join(" ")}
          defaultOpen={index === 0}
        >
          {group.rows.map((row) => {
            const [min, max, step] = ranges[row.token] ?? [0, 0, 1]
            if (row.kind === "shadow") {
              const perMode = isModeShadow(row.token)
              const value = shapeFor(row.token, mode, shape, shapeDark)
              return (
                <ShadowItem
                  // a fresh card per mode, so its open sliders follow the value
                  key={`${row.token}-${perMode ? mode : ""}`}
                  label={perMode ? `${row.label} (${mode})` : row.label}
                  note={row.note}
                  value={value}
                  edited={
                    perMode
                      ? shadowChanged(row.token, mode, value)
                      : shapeChanged(row.token, value)
                  }
                  onChange={(next) => setShape(row.token, next, mode)}
                  onReset={() => resetShape([row.token], mode)}
                />
              )
            }
            return (
              <SettingItem
                key={row.token}
                label={row.label}
                note={row.note}
                edited={shapeChanged(row.token, shape[row.token])}
                onReset={() => resetShape([row.token])}
              >
                <NumberField
                  label={`${row.label} in px`}
                  hint="Size in pixels"
                  value={
                    shape[row.token] ? toPx(shape[row.token], shape) : null
                  }
                  min={min}
                  max={max}
                  step={step}
                  onCommit={(value) =>
                    setShape(
                      row.token,
                      // screen pixels, not a share of the text size
                      ["icon-stroke", "checker-size"].includes(row.token)
                        ? `${value}px`
                        : toCss(value)
                    )
                  }
                />
              </SettingItem>
            )
          })}
          {group.id === "spacing" && (
            <SettingItem
              label={densitySetting.label}
              note={densitySetting.note}
              edited={false}
              onReset={() => {}}
            >
              <ChoiceSelect
                label={densitySetting.label}
                items={densityOptions}
                value={density}
                onChange={(value) => onDensityChange(value as Density)}
              />
            </SettingItem>
          )}
        </PanelSection>
      ))}
    </div>
  )
}
