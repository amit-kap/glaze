import { Checkbox } from "@amit-kap/glaze/components/checkbox"
import { Label } from "@amit-kap/glaze/components/label"
import { Switch } from "@amit-kap/glaze/components/switch"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground } from "../types"

const controls = {
  label: { type: "text", label: "Label", default: "Email me updates" },
  with: {
    type: "enum",
    label: "Beside",
    options: ["checkbox", "switch"],
    names: { checkbox: "Checkbox", switch: "Switch" },
    default: "checkbox",
  },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

export default definePlayground({
  controls,
  render(values) {
    const { label, disabled } = values
    const Control = values.with === "switch" ? Switch : Checkbox
    return (
      <div className="flex items-center gap-2">
        <Control
          id="example"
          aria-label={label ? undefined : "Example"}
          disabled={disabled}
        />
        {/* Base UI marks a disabled control with data-disabled, not
            :disabled, so the label is told by its group. */}
        <span className="group" data-disabled={disabled}>
          <Label htmlFor="example">{label}</Label>
        </span>
      </div>
    )
  },
  code(values) {
    const { label, disabled } = values
    const tag = values.with === "switch" ? "Switch" : "Checkbox"
    const name = jsxElement(
      "Label",
      [jsxProp("htmlFor", "example")],
      label ? [jsxText(label)] : []
    )
    return [
      jsxElement(
        tag,
        [
          jsxProp("id", "example"),
          ...(label ? [] : [jsxProp("aria-label", "Example")]),
          ...(disabled ? ["disabled"] : []),
        ],
        []
      ),
      disabled
        ? jsxElement(
            "span",
            [jsxProp("className", "group"), "data-disabled={true}"],
            [name]
          )
        : name,
    ].join("\n")
  },
})
