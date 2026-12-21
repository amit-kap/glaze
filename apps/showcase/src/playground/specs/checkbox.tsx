import { Checkbox } from "@amit-kap/glaze/components/checkbox"
import { Label } from "@amit-kap/glaze/components/label"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground } from "../types"

const controls = {
  label: { type: "text", label: "Label", default: "Accept terms" },
  checked: { type: "boolean", label: "Checked", default: false },
  invalid: { type: "boolean", label: "Invalid", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

export default definePlayground({
  controls,
  render({ label, checked, invalid, disabled }) {
    return (
      <div className="flex items-center gap-2">
        <Checkbox
          // The control sets how it starts; clicking works from there.
          key={String(checked)}
          id="example"
          aria-label={label ? undefined : "Example"}
          defaultChecked={checked}
          aria-invalid={invalid || undefined}
          disabled={disabled}
        />
        <Label htmlFor="example">{label}</Label>
      </div>
    )
  },
  code({ label, checked, invalid, disabled }) {
    return [
      jsxElement(
        "Checkbox",
        [
          jsxProp("id", "example"),
          ...(label ? [] : [jsxProp("aria-label", "Example")]),
          ...(checked ? ["defaultChecked"] : []),
          ...(invalid ? ["aria-invalid"] : []),
          ...(disabled ? ["disabled"] : []),
        ],
        []
      ),
      jsxElement(
        "Label",
        [jsxProp("htmlFor", "example")],
        label ? [jsxText(label)] : []
      ),
    ].join("\n")
  },
})
