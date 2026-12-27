import * as React from "react"

import { ColorField } from "@amit-kap/glaze/components/color-field"
import { jsxElement, jsxProp } from "../code"
import { resetAction, resetActionCode } from "../reset-action"
import { definePlayground, type Value, type Values } from "../types"

const controls = {
  format: {
    type: "enum",
    label: "Writes",
    options: ["hex", "rgb", "hsl", "oklch"],
    names: { hex: "HEX", rgb: "RGB", hsl: "HSL", oklch: "OKLCH" },
    default: "hex",
  },
  placeholder: {
    type: "text",
    label: "Placeholder",
    default: "Mixed",
    when: (values: Record<string, Value>) => values.empty as boolean,
  },
  empty: { type: "boolean", label: "Empty", default: false },
  end: { type: "text", label: "End text", default: "" },
  opacity: { type: "boolean", label: "Opacity", default: true },
  invalid: { type: "boolean", label: "Invalid", default: false },
  inherited: { type: "boolean", label: "Inherited", default: false },
  hoverAction: { type: "boolean", label: "Reset action", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

// The value is shown under the field, in the notation it writes.
function Preview(values: Values<typeof controls>) {
  const { format, placeholder, empty, end, opacity } = values
  const { inherited, hoverAction, invalid, disabled } = values
  const [color, setColor] = React.useState<string | null>(
    empty ? null : "#0C8CE9"
  )
  return (
    <div className="flex w-60 flex-col gap-2">
      <ColorField
        aria-label="Fill color"
        value={color}
        onValueChange={setColor}
        format={format}
        placeholder={placeholder}
        endAdornment={end}
        hideOpacity={!opacity}
        inherited={inherited}
        hoverAction={hoverAction && resetAction(() => setColor("#0C8CE9"))}
        disabled={disabled}
        aria-invalid={invalid || undefined}
      />
      <output className="font-mono text-caption text-muted-foreground">
        {color ?? "null"}
      </output>
    </div>
  )
}

export default definePlayground({
  controls,
  render(values) {
    return <Preview key={String(values.empty)} {...values} />
  },
  code(values) {
    const { format, placeholder, empty, end, opacity } = values
    const { inherited, hoverAction, invalid, disabled } = values
    const state = `const [color, setColor] = useState${
      empty ? "<string | null>(null)" : '("#0C8CE9")'
    }`
    const field = jsxElement(
      "ColorField",
      [
        jsxProp("aria-label", "Fill color"),
        "value={color}",
        "onValueChange={setColor}",
        ...(format === "hex" ? [] : [jsxProp("format", format)]),
        ...(empty && placeholder ? [jsxProp("placeholder", placeholder)] : []),
        ...(end ? [jsxProp("endAdornment", end)] : []),
        ...(opacity ? [] : ["hideOpacity"]),
        ...(inherited ? ["inherited"] : []),
        ...(hoverAction ? [resetActionCode] : []),
        ...(invalid ? ["aria-invalid"] : []),
        ...(disabled ? ["disabled"] : []),
      ],
      []
    )
    return `${state}\n\n${field}`
  },
})
