import { Textarea } from "@amit-kap/glaze/components/textarea"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const controls = {
  placeholder: { type: "text", label: "Placeholder", default: "Type here" },
  invalid: { type: "boolean", label: "Invalid", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

export default definePlayground({
  controls,
  render({ placeholder, invalid, disabled }) {
    return (
      <div className="w-full max-w-80">
        <Textarea
          placeholder={placeholder}
          aria-label="Example"
          aria-invalid={invalid || undefined}
          disabled={disabled}
        />
      </div>
    )
  },
  code({ placeholder, invalid, disabled }) {
    return jsxElement(
      "Textarea",
      [
        ...(placeholder ? [jsxProp("placeholder", placeholder)] : []),
        ...(invalid ? ["aria-invalid"] : []),
        ...(disabled ? ["disabled"] : []),
      ],
      []
    )
  },
})
