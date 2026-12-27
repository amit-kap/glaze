import * as React from "react"

import { ColorPicker } from "@amit-kap/glaze/components/color-picker"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const SWATCHES = ["#6B97FF", "#F472B6", "#22C55E", "#F59E0B", "#111827"]

const controls = {
  format: {
    type: "enum",
    label: "Format",
    options: ["hex", "rgb", "hsl", "oklch"],
    names: { hex: "HEX", rgb: "RGB", hsl: "HSL", oklch: "OKLCH" },
    default: "hex",
  },
  swatches: { type: "boolean", label: "Swatches", default: false },
  fields: { type: "boolean", label: "Fields", default: true },
  preview: { type: "boolean", label: "Preview swatch", default: true },
  eyedropper: { type: "boolean", label: "Eyedropper", default: true },
  opacity: { type: "boolean", label: "Opacity", default: true },
  card: { type: "boolean", label: "Card", default: true },
  compact: { type: "boolean", label: "Compact", default: false },
} as const

// The color is the preview's own: the page's theme is left alone.
function Preview(values: Values<typeof controls>) {
  const { format, swatches, fields, preview, eyedropper, card } = values
  const { opacity } = values
  const [color, setColor] = React.useState("#6B97FF")
  return (
    <div className="w-60">
      <ColorPicker
        key={format}
        value={color}
        onValueChange={setColor}
        defaultFormat={format}
        swatches={swatches ? SWATCHES : undefined}
        showFields={fields}
        hidePreview={!preview}
        hideEyedropper={!eyedropper}
        hideOpacity={!opacity}
        card={card}
        compact={values.compact}
      />
    </div>
  )
}

export default definePlayground({
  controls,
  render(values) {
    return <Preview {...values} />
  },
  code(values) {
    const { format, swatches, fields, preview } = values
    const { eyedropper, opacity, card, compact } = values
    return jsxElement(
      "ColorPicker",
      [
        ...(format === "hex" ? [] : [jsxProp("defaultFormat", format)]),
        ...(swatches
          ? [`swatches={${JSON.stringify(SWATCHES).replaceAll(",", ", ")}}`]
          : []),
        ...(fields ? [] : ["showFields={false}"]),
        ...(preview ? [] : ["hidePreview"]),
        ...(eyedropper ? [] : ["hideEyedropper"]),
        ...(opacity ? [] : ["hideOpacity"]),
        ...(card ? [] : ["card={false}"]),
        ...(compact ? ["compact"] : []),
      ],
      []
    )
  },
})
