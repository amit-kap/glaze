import { Input } from "@amit-kap/glaze/components/input"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const controls = {
  size: {
    type: "enum",
    label: "Size",
    options: ["xs", "default", "lg"],
    default: "default",
  },
  variant: {
    type: "enum",
    label: "Variant",
    options: ["default", "quiet"],
    default: "default",
  },
  type: {
    type: "enum",
    label: "Type",
    options: ["text", "email", "password", "number"],
    default: "text",
  },
  placeholder: { type: "text", label: "Placeholder", default: "Type here" },
  invalid: { type: "boolean", label: "Invalid", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

export default definePlayground({
  controls,
  render({ size, variant, type, placeholder, invalid, disabled }) {
    return (
      <div className="w-full max-w-72">
        <Input
          size={size}
          variant={variant}
          type={type}
          placeholder={placeholder}
          aria-label="Example"
          aria-invalid={invalid || undefined}
          disabled={disabled}
        />
      </div>
    )
  },
  code({ size, variant, type, placeholder, invalid, disabled }) {
    return jsxElement(
      "Input",
      [
        ...(type === "text" ? [] : [jsxProp("type", type)]),
        ...(size === "default" ? [] : [jsxProp("size", size)]),
        ...(variant === "default" ? [] : [jsxProp("variant", variant)]),
        ...(placeholder ? [jsxProp("placeholder", placeholder)] : []),
        ...(invalid ? ["aria-invalid"] : []),
        ...(disabled ? ["disabled"] : []),
      ],
      []
    )
  },
})
