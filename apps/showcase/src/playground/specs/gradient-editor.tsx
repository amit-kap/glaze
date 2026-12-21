import * as React from "react"

import {
  GradientEditor,
  gradientCss,
  type GradientEditorValue,
} from "@amit-kap/glaze/components/gradient-editor"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const COLORS = ["#0C8CE9", "#8B5CF6", "#F472B6", "#F59E0B", "#22C55E"]

const controls = {
  kind: {
    type: "enum",
    label: "Type",
    options: ["linear", "radial", "conic"],
    names: { linear: "Linear", radial: "Radial", conic: "Conic" },
    default: "linear",
  },
  count: { type: "number", label: "Stops", default: 2, min: 2, max: 5 },
  result: { type: "boolean", label: "Result", default: true },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

const valueOf = ({
  kind,
  count,
}: Values<typeof controls>): GradientEditorValue => ({
  kind,
  angle: 90,
  stops: Array.from({ length: count }, (_, index) => ({
    color: COLORS[index],
    position: Math.round((index * 100) / (count - 1)),
  })),
})

function Preview(values: Values<typeof controls>) {
  const [value, setValue] = React.useState(() => valueOf(values))
  return (
    <div className="flex w-60 flex-col gap-2">
      <GradientEditor
        aria-label="Fill gradient"
        value={value}
        onValueChange={setValue}
        disabled={values.disabled}
      />
      {values.result && (
        <div
          data-testid="gradient-result"
          className="h-32 rounded-control border"
          style={{ backgroundImage: gradientCss(value) }}
        />
      )}
    </div>
  )
}

export default definePlayground({
  controls,
  render(values) {
    return <Preview key={`${values.kind} ${values.count}`} {...values} />
  },
  code(values) {
    const { kind, angle, stops } = valueOf(values)
    const state = [
      "const [value, setValue] = useState<GradientEditorValue>({",
      `  kind: "${kind}",`,
      `  angle: ${angle},`,
      "  stops: [",
      ...stops.map(
        ({ color, position }) =>
          `    { color: "${color}", position: ${position} },`
      ),
      "  ],",
      "})",
    ].join("\n")
    const editor = jsxElement(
      "GradientEditor",
      [
        jsxProp("aria-label", "Fill gradient"),
        "value={value}",
        "onValueChange={setValue}",
        ...(values.disabled ? ["disabled"] : []),
      ],
      []
    )
    const result = values.result
      ? `\n<div\n  className="h-32 rounded-control border"\n  style={{ backgroundImage: gradientCss(value) }}\n/>`
      : ""
    return `${state}\n\n${editor}${result}`
  },
})
