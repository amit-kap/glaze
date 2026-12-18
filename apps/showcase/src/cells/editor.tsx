import * as React from "react"
import { PlusIcon } from "lucide-react"

import {
  AlignmentGrid,
  type AlignmentGridValue,
} from "@amit-kap/glaze/components/alignment-grid"
import { ColorField } from "@amit-kap/glaze/components/color-field"
import { ColorPicker } from "@amit-kap/glaze/components/color-picker"
import { ColorSwatch } from "@amit-kap/glaze/components/color-swatch"
import { ContrastBadge } from "@amit-kap/glaze/components/contrast-badge"
import { FontFamilyPicker } from "@amit-kap/glaze/components/font-picker"
import {
  GradientEditor,
  gradientCss,
  type GradientEditorValue,
} from "@amit-kap/glaze/components/gradient-editor"

import { Button } from "@amit-kap/glaze/components/button"
import { NumberField } from "@amit-kap/glaze/components/number-field"
import { PanelSection } from "@amit-kap/glaze/components/panel-section"
import { PropertyRow } from "@amit-kap/glaze/components/property-row"

import type { Cell } from "./cell"

const VIOLET = "#7C3AED"

function ColorPickerCell() {
  return (
    <ColorPicker
      card={false}
      hidePreview
      // Whether the browser has one is not known when the page is pre-rendered.
      hideEyedropper
      defaultValue={VIOLET}
    />
  )
}

function ColorFieldCell() {
  const [color, setColor] = React.useState(VIOLET)
  return (
    <ColorField
      aria-label="Fill color"
      value={color}
      onValueChange={setColor}
      className="w-full max-w-50"
    />
  )
}

function ColorSwatchCell() {
  return <ColorSwatch value={VIOLET} label="Violet" />
}

function GradientEditorCell() {
  const [value, setValue] = React.useState<GradientEditorValue>({
    kind: "linear",
    angle: 90,
    stops: [
      { color: VIOLET, position: 0 },
      { color: "#EC4899", position: 50 },
      { color: "#F59E0B", position: 100 },
    ],
  })
  return (
    <div className="flex w-full max-w-100 flex-col gap-4">
      <div
        className="h-28 rounded-control"
        style={{ backgroundImage: gradientCss(value) }}
      />
      <GradientEditor
        aria-label="Fill gradient"
        value={value}
        onValueChange={setValue}
      />
    </div>
  )
}

// Faces the page or the system already has: nothing is downloaded.
const families = ["Geist", "Georgia", "Helvetica", "Times New Roman", "Verdana"]

function FontPickerCell() {
  const [family, setFamily] = React.useState("Geist")
  return (
    <div className="flex w-full flex-col gap-2">
      <p
        className="pb-4 text-center text-display"
        style={{ fontFamily: `"${family}", var(--font-sans)` }}
      >
        Aa
      </p>
      <FontFamilyPicker
        families={families}
        value={family}
        onValueChange={setFamily}
      />
    </div>
  )
}

function ContrastBadgeCell() {
  return <ContrastBadge foreground="#333333" background="#FFFFFF" />
}

function AlignmentGridCell() {
  const [align, setAlign] = React.useState<AlignmentGridValue>({
    x: "center",
    y: "center",
  })
  return (
    <AlignmentGrid
      aria-label="Alignment"
      value={align}
      onValueChange={setAlign}
    />
  )
}

function PanelSectionCell() {
  const [opacity, setOpacity] = React.useState(100)
  const [blur, setBlur] = React.useState<number | null>(null)
  return (
    <PanelSection
      title="Appearance"
      divided={false}
      className="w-full max-w-80"
      actions={
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Add blur"
          disabled={blur !== null}
          onClick={() => setBlur(4)}
        >
          <PlusIcon />
        </Button>
      }
    >
      <div className="flex flex-col gap-1 px-(--panel-padding) text-body">
        <PropertyRow name="opacity">
          <span className="flex-1 text-muted-foreground">Opacity</span>
          <NumberField
            size="xs"
            aria-label="Opacity"
            unit="%"
            min={0}
            max={100}
            value={opacity}
            onValueChange={setOpacity}
            className="w-16"
          />
        </PropertyRow>
        {blur !== null && (
          <PropertyRow name="blur" onRemove={() => setBlur(null)}>
            <span className="flex-1 text-muted-foreground">Blur</span>
            <NumberField
              size="xs"
              aria-label="Blur"
              unit="px"
              min={0}
              value={blur}
              onValueChange={setBlur}
              className="w-16"
            />
          </PropertyRow>
        )}
      </div>
    </PanelSection>
  )
}

function PropertyRowCell() {
  const [radius, setRadius] = React.useState(10)
  return (
    <div className="w-full max-w-80 text-body">
      <PropertyRow name="radius">
        <span className="flex-1 text-muted-foreground">Radius</span>
        <NumberField
          size="xs"
          aria-label="Radius"
          unit="px"
          min={0}
          value={radius}
          onValueChange={setRadius}
          className="w-16"
        />
      </PropertyRow>
    </div>
  )
}

export const editorCells: Cell[] = [
  { id: "color-picker", demo: ColorPickerCell, rows: 2 },
  { id: "color-field", demo: ColorFieldCell },
  { id: "color-swatch", demo: ColorSwatchCell },
  { id: "gradient-editor", demo: GradientEditorCell, cols: 2, rows: 2 },
  { id: "font-picker", demo: FontPickerCell, rows: 2 },
  { id: "contrast-badge", demo: ContrastBadgeCell },
  { id: "alignment-grid", demo: AlignmentGridCell },
  { id: "panel-section", demo: PanelSectionCell, cols: 3 },
  { id: "property-row", demo: PropertyRowCell, cols: 3 },
]
