import { Slider } from "@amit-kap/glaze/components/slider"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Value } from "../types"

// The inset slider is horizontal only, and only it has sizes, ticks and ends.
const inset = (values: Record<string, Value>) => values.variant === "inset"

const controls = {
  variant: {
    type: "enum",
    label: "Variant",
    options: ["default", "inset"],
    default: "default",
  },
  orientation: {
    type: "enum",
    label: "Orientation",
    options: ["horizontal", "vertical"],
    names: { horizontal: "Row", vertical: "Column" },
    default: "horizontal",
    when: (values: Record<string, Value>) => !inset(values),
  },
  size: {
    type: "enum",
    label: "Size",
    options: ["sm", "default", "lg"],
    names: { sm: "Small", default: "Default", lg: "Large" },
    default: "default",
    when: inset,
  },
  step: {
    type: "enum",
    label: "Step",
    options: ["1", "10", "25"],
    default: "1",
  },
  range: { type: "boolean", label: "Range", default: false },
  ticks: { type: "boolean", label: "Ticks", default: false, when: inset },
  ends: {
    type: "boolean",
    label: "Value and max",
    default: false,
    when: inset,
  },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

export default definePlayground({
  controls,
  render({ variant, orientation, size, step, range, ticks, ends, disabled }) {
    const shared = {
      defaultValue: range ? [25, 75] : [50],
      step: Number(step),
      disabled,
      "aria-label": "Example",
    }
    const vertical = variant === "default" && orientation === "vertical"
    return (
      <div className={vertical ? "flex justify-center" : "w-full max-w-72"}>
        {variant === "inset" ? (
          <Slider
            key={`inset ${range}`}
            {...shared}
            variant="inset"
            size={size}
            ticks={ticks}
            showMinMax={ends}
          />
        ) : (
          <Slider
            key={`default ${range}`}
            {...shared}
            orientation={orientation}
            className={vertical ? "h-40" : undefined}
          />
        )}
      </div>
    )
  },
  code({ variant, orientation, size, step, range, ticks, ends, disabled }) {
    const own =
      variant === "inset"
        ? [
            jsxProp("variant", variant),
            ...(size === "default" ? [] : [jsxProp("size", size)]),
            ...(ticks ? ["ticks"] : []),
            ...(ends ? ["showMinMax"] : []),
          ]
        : orientation === "vertical"
          ? [jsxProp("orientation", orientation), jsxProp("className", "h-40")]
          : []
    return jsxElement(
      "Slider",
      [
        ...own,
        `defaultValue={[${range ? "25, 75" : "50"}]}`,
        ...(step === "1" ? [] : [`step={${step}}`]),
        ...(disabled ? ["disabled"] : []),
        jsxProp("aria-label", "Example"),
      ],
      []
    )
  },
})
