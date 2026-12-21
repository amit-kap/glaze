import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@amit-kap/glaze/components/combobox"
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
  placeholder: { type: "text", label: "Placeholder", default: "Pick a fruit" },
  count: { type: "number", label: "Options", default: 4, min: 2, max: 8 },
  clear: { type: "boolean", label: "Clear button", default: false },
  trigger: { type: "boolean", label: "Trigger", default: true },
  invalid: { type: "boolean", label: "Invalid", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

const fruitsOf = ({ count }: Values<typeof controls>) => FRUITS.slice(0, count)

export default definePlayground({
  controls,
  render(values) {
    const { size, placeholder, count, clear, trigger } = values
    const { invalid, disabled } = values
    return (
      // The chosen fruit may be one that was taken away.
      <Combobox key={count} items={fruitsOf(values)} disabled={disabled}>
        <ComboboxInput
          size={size}
          placeholder={placeholder}
          showClear={clear}
          showTrigger={trigger}
          disabled={disabled}
          aria-label="Example"
          aria-invalid={invalid || undefined}
          className="w-56"
        />
        <ComboboxContent>
          <ComboboxEmpty>No fruit found.</ComboboxEmpty>
          <ComboboxList>
            {(fruit: string) => (
              <ComboboxItem key={fruit} value={fruit}>
                {fruit}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    )
  },
  code(values) {
    const { size, placeholder, clear, trigger, invalid, disabled } = values
    const items = fruitsOf(values)
      .map((fruit) => `"${fruit}"`)
      .join(", ")
    return jsxElement(
      "Combobox",
      [`items={[${items}]}`, ...(disabled ? ["disabled"] : [])],
      [
        jsxElement(
          "ComboboxInput",
          [
            ...(size === "default" ? [] : [jsxProp("size", size)]),
            ...(placeholder ? [jsxProp("placeholder", placeholder)] : []),
            ...(clear ? ["showClear"] : []),
            ...(trigger ? [] : ["showTrigger={false}"]),
            ...(invalid ? ["aria-invalid"] : []),
            ...(disabled ? ["disabled"] : []),
            jsxProp("className", "w-56"),
          ],
          []
        ),
        jsxElement(
          "ComboboxContent",
          [],
          [
            "<ComboboxEmpty>No fruit found.</ComboboxEmpty>",
            jsxElement(
              "ComboboxList",
              [],
              [
                "{(fruit) => (\n  <ComboboxItem key={fruit} value={fruit}>\n    {fruit}\n  </ComboboxItem>\n)}",
              ]
            ),
          ]
        ),
      ]
    )
  },
})
