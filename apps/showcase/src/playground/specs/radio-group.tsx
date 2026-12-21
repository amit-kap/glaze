import { Label } from "@amit-kap/glaze/components/label"
import {
  RadioGroup,
  RadioGroupItem,
} from "@amit-kap/glaze/components/radio-group"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  label: { type: "text", label: "Label", default: "Option {n}" },
  count: { type: "number", label: "Options", default: 3, min: 2, max: 8 },
  invalid: { type: "boolean", label: "Invalid", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

const optionsOf = ({ count, label }: Values<typeof controls>) =>
  Array.from({ length: count }, (_, index) => ({
    value: String(index + 1),
    name: label.replaceAll("{n}", String(index + 1)),
  }))

export default definePlayground({
  controls,
  render(values) {
    const { count, invalid, disabled } = values
    return (
      <RadioGroup
        key={count}
        defaultValue="1"
        disabled={disabled}
        aria-label="Example"
        className="w-fit"
      >
        {optionsOf(values).map(({ value, name }) => (
          <div key={value} className="flex items-center gap-2">
            <RadioGroupItem
              value={value}
              id={`option-${value}`}
              aria-label={name ? undefined : value}
              aria-invalid={invalid || undefined}
            />
            <Label htmlFor={`option-${value}`}>{name}</Label>
          </div>
        ))}
      </RadioGroup>
    )
  },
  code(values) {
    const { invalid, disabled } = values
    const rows = optionsOf(values).map(({ value, name }) =>
      jsxElement(
        "div",
        [jsxProp("className", "flex items-center gap-2")],
        [
          jsxElement(
            "RadioGroupItem",
            [
              jsxProp("value", value),
              jsxProp("id", `option-${value}`),
              ...(name ? [] : [jsxProp("aria-label", value)]),
              ...(invalid ? ["aria-invalid"] : []),
            ],
            []
          ),
          jsxElement(
            "Label",
            [jsxProp("htmlFor", `option-${value}`)],
            name ? [jsxText(name)] : []
          ),
        ]
      )
    )
    return jsxElement(
      "RadioGroup",
      [
        jsxProp("defaultValue", "1"),
        ...(disabled ? ["disabled"] : []),
        jsxProp("className", "w-fit"),
      ],
      rows
    )
  },
})
