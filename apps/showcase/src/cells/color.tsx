import * as React from "react"

import {
  AlignmentGrid,
  type AlignmentGridValue,
} from "@amit-kap/glaze/components/alignment-grid"
import { ColorField } from "@amit-kap/glaze/components/color-field"
import { ColorPicker } from "@amit-kap/glaze/components/color-picker"
import { ColorSwatch } from "@amit-kap/glaze/components/color-swatch"
import { ContrastBadge } from "@amit-kap/glaze/components/contrast-badge"
import {
  FontFamilyPicker,
  FontWeightPicker,
} from "@amit-kap/glaze/components/font-picker"
import {
  GradientEditor,
  gradientCss,
  type GradientEditorValue,
} from "@amit-kap/glaze/components/gradient-editor"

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

const swatches = [
  { value: "#171717", label: "Black" },
  { value: VIOLET, label: "Violet" },
  { value: "#EC4899", label: "Pink" },
  { value: "#F59E0B", label: "Amber" },
  { value: "#10B981", label: "Green" },
]

function ColorSwatchCell() {
  const [color, setColor] = React.useState(VIOLET)
  return (
    <div className="flex items-center gap-2">
      {swatches.map(({ value, label }) => (
        <ColorSwatch
          key={value}
          value={value}
          label={label}
          render={<button type="button" />}
          aria-pressed={color === value}
          onClick={() => setColor(value)}
          className="cursor-pointer ring-offset-2 ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-foreground"
        />
      ))}
    </div>
  )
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
  const [weight, setWeight] = React.useState(500)
  return (
    <div className="flex w-full flex-col gap-2">
      <p
        className="pb-4 text-center text-display"
        style={{
          fontFamily: `"${family}", var(--font-sans)`,
          fontWeight: weight,
        }}
      >
        Aa
      </p>
      <FontFamilyPicker
        families={families}
        value={family}
        onValueChange={setFamily}
      />
      <FontWeightPicker value={weight} onValueChange={setWeight} />
    </div>
  )
}

function ContrastBadgeCell() {
  return (
    <div className="flex items-center gap-2">
      <ContrastBadge foreground="#333333" background="#FFFFFF" />
      <ContrastBadge foreground="#B2B2B2" background="#FFFFFF" />
    </div>
  )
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

export const colorCells: Cell[] = [
  { id: "color-picker", demo: ColorPickerCell, rows: 2 },
  { id: "color-field", demo: ColorFieldCell },
  { id: "color-swatch", demo: ColorSwatchCell },
  { id: "gradient-editor", demo: GradientEditorCell, cols: 2, rows: 2 },
  { id: "font-picker", demo: FontPickerCell, rows: 2 },
  { id: "contrast-badge", demo: ContrastBadgeCell },
  { id: "alignment-grid", demo: AlignmentGridCell },
]
