import { CheckIcon, XIcon } from "lucide-react"

import { Label } from "@amit-kap/glaze/components/label"
import { Switch } from "@amit-kap/glaze/components/switch"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground } from "../types"

const controls = {
  size: {
    type: "enum",
    label: "Size",
    options: ["sm", "default"],
    names: { sm: "Small", default: "Default" },
    default: "default",
  },
  label: { type: "text", label: "Label", default: "Airplane mode" },
  icons: { type: "boolean", label: "Icons", default: false },
  checked: { type: "boolean", label: "Checked", default: false },
  invalid: { type: "boolean", label: "Invalid", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

export default definePlayground({
  controls,
  render({ size, label, icons, checked, invalid, disabled }) {
    return (
      <div className="flex items-center gap-2">
        <Switch
          // The control sets how it starts; clicking works from there.
          key={String(checked)}
          id="example"
          size={size}
          {...(icons
            ? { icon: <XIcon />, checkedIcon: <CheckIcon /> }
            : undefined)}
          aria-label={label ? undefined : "Example"}
          defaultChecked={checked}
          aria-invalid={invalid || undefined}
          disabled={disabled}
        />
        <Label htmlFor="example">{label}</Label>
      </div>
    )
  },
  code({ size, label, icons, checked, invalid, disabled }) {
    return [
      jsxElement(
        "Switch",
        [
          jsxProp("id", "example"),
          ...(size === "default" ? [] : [jsxProp("size", size)]),
          ...(icons ? ["icon={<XIcon />}", "checkedIcon={<CheckIcon />}"] : []),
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
