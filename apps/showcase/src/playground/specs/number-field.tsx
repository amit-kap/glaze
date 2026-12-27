import { StarIcon } from "lucide-react"
import * as React from "react"

import { NumberField } from "@amit-kap/glaze/components/number-field"
import { jsxElement, jsxProp } from "../code"
import { resetAction, resetActionCode } from "../reset-action"
import { definePlayground, type Values } from "../types"

const controls = {
  size: {
    type: "enum",
    label: "Size",
    options: ["xs", "default", "lg"],
    default: "default",
  },
  step: {
    type: "enum",
    label: "Step",
    options: ["1", "5", "10"],
    default: "1",
  },
  label: { type: "text", label: "Label", default: "X" },
  unit: { type: "text", label: "Unit", default: "px" },
  icon: { type: "boolean", label: "Icon", default: false },
  limits: { type: "boolean", label: "Limit 0 to 100", default: false },
  empty: { type: "boolean", label: "Empty, steps from 40", default: false },
  measured: {
    type: "boolean",
    label: "Measured, Fill until typed",
    default: false,
  },
  inherited: { type: "boolean", label: "Inherited", default: false },
  hoverAction: { type: "boolean", label: "Reset action", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

function Preview(values: Values<typeof controls>) {
  const { size, step, label, unit, icon, limits, inherited, disabled } = values
  const { hoverAction, empty, measured } = values
  const [value, setValue] = React.useState<number | null>(empty ? null : 40)
  const [set, setSet] = React.useState(false)
  const drawn = measured && !set
  return (
    <NumberField
      size={size}
      step={Number(step)}
      label={icon ? <StarIcon /> : label || undefined}
      unit={drawn ? "Fill" : unit || undefined}
      measured={drawn}
      min={limits ? 0 : undefined}
      max={limits ? 100 : undefined}
      inherited={inherited}
      hoverAction={
        hoverAction &&
        resetAction(() => {
          setValue(40)
          setSet(false)
        })
      }
      disabled={disabled}
      value={value}
      stepFrom={empty ? 40 : undefined}
      placeholder={empty ? "Fill" : undefined}
      onValueChange={(next) => {
        setValue(next)
        setSet(true)
      }}
      aria-label="Example"
    />
  )
}

export default definePlayground({
  controls,
  render(values) {
    return (
      <div className="w-40">
        {/* A value outside new limits starts over, and so does an emptied one. */}
        <Preview
          key={`${values.limits} ${values.empty} ${values.measured}`}
          {...values}
        />
      </div>
    )
  },
  code(values) {
    const { size, step, label, unit, icon, limits, empty } = values
    const { inherited, hoverAction, disabled, measured } = values
    return jsxElement(
      "NumberField",
      [
        jsxProp("aria-label", "Example"),
        "value={value}",
        "onValueChange={setValue}",
        ...(size === "default" ? [] : [jsxProp("size", size)]),
        ...(step === "1" ? [] : [`step={${step}}`]),
        ...(icon
          ? ["label={<StarIcon />}"]
          : label
            ? [jsxProp("label", label)]
            : []),
        ...(unit ? [jsxProp("unit", unit)] : []),
        ...(limits ? ["min={0}", "max={100}"] : []),
        ...(empty ? ["stepFrom={40}", jsxProp("placeholder", "Fill")] : []),
        ...(measured ? ["measured"] : []),
        ...(inherited ? ["inherited"] : []),
        ...(hoverAction ? [resetActionCode] : []),
        ...(disabled ? ["disabled"] : []),
      ],
      []
    )
  },
})
