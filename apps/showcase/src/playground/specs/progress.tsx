import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@amit-kap/glaze/components/progress"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const controls = {
  value: {
    type: "enum",
    label: "Value",
    options: ["0", "25", "50", "75", "100"],
    default: "50",
  },
  tone: {
    type: "enum",
    label: "Tone",
    options: ["primary", "neutral"],
    default: "primary",
  },
  label: { type: "boolean", label: "Label", default: false },
  showValue: { type: "boolean", label: "Show value", default: false },
  threshold: { type: "boolean", label: "Threshold", default: false },
} as const

export default definePlayground({
  controls,
  render({ value, tone, label, showValue, threshold }) {
    return (
      <Progress
        value={Number(value)}
        tone={tone}
        threshold={threshold ? 80 : undefined}
        aria-label={label ? undefined : "Upload"}
        className="w-full max-w-80"
      >
        {label && <ProgressLabel>Upload</ProgressLabel>}
        {showValue && <ProgressValue />}
      </Progress>
    )
  },
  code({ value, tone, label, showValue, threshold }) {
    return jsxElement(
      "Progress",
      [
        `value={${value}}`,
        ...(tone === "primary" ? [] : [jsxProp("tone", tone)]),
        ...(threshold ? ["threshold={80}"] : []),
        ...(label ? [] : [jsxProp("aria-label", "Upload")]),
        jsxProp("className", "w-full max-w-80"),
      ],
      [
        ...(label ? [jsxElement("ProgressLabel", [], ["Upload"])] : []),
        ...(showValue ? ["<ProgressValue />"] : []),
      ]
    )
  },
})
