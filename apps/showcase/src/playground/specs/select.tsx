import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amit-kap/glaze/components/select"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const FRUITS = [
  "Apple",
  "Banana",
  "Cherry",
  "Grape",
  "Mango",
  "Peach",
  "Pear",
  "Plum",
]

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
  placeholder: { type: "text", label: "Placeholder", default: "Pick a fruit" },
  count: { type: "number", label: "Options", default: 4, min: 2, max: 8 },
  alignItem: { type: "boolean", label: "Cover the trigger", default: true },
  invalid: { type: "boolean", label: "Invalid", default: false },
  inherited: { type: "boolean", label: "Inherited", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

const fruitsOf = ({ count }: Values<typeof controls>) => FRUITS.slice(0, count)

export default definePlayground({
  controls,
  render(values) {
    const { size, variant, placeholder, count } = values
    const { alignItem, inherited, invalid, disabled } = values
    return (
      // The chosen fruit may be one that was taken away. An inherited value needs
      // one to show.
      <Select
        key={`${count}-${inherited}`}
        defaultValue={inherited ? FRUITS[0] : undefined}
        disabled={disabled}
      >
        <SelectTrigger
          size={size}
          variant={variant}
          inherited={inherited}
          aria-label="Example"
          aria-invalid={invalid || undefined}
          className="w-48"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={alignItem}>
          {fruitsOf(values).map((fruit) => (
            <SelectItem key={fruit} value={fruit}>
              {fruit}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )
  },
  code(values) {
    const { size, variant, placeholder } = values
    const { alignItem, inherited, invalid, disabled } = values
    const root = [
      ...(inherited ? [jsxProp("defaultValue", FRUITS[0])] : []),
      ...(disabled ? ["disabled"] : []),
    ]
    return jsxElement("Select", root, [
      jsxElement(
        "SelectTrigger",
        [
          ...(size === "default" ? [] : [jsxProp("size", size)]),
          ...(variant === "default" ? [] : [jsxProp("variant", variant)]),
          ...(inherited ? ["inherited"] : []),
          ...(invalid ? ["aria-invalid"] : []),
          jsxProp("className", "w-48"),
        ],
        [
          jsxElement(
            "SelectValue",
            placeholder ? [jsxProp("placeholder", placeholder)] : [],
            []
          ),
        ]
      ),
      jsxElement(
        "SelectContent",
        alignItem ? [] : ["alignItemWithTrigger={false}"],
        fruitsOf(values).map((fruit) =>
          jsxElement("SelectItem", [jsxProp("value", fruit)], [fruit])
        )
      ),
    ])
  },
})
