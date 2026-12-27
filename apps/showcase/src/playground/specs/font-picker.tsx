import * as React from "react"

import {
  FontFamilyPicker,
  FontWeightPicker,
} from "@amit-kap/glaze/components/font-picker"
import { jsxElement, jsxProp } from "../code"
import { resetAction, resetActionCode } from "../reset-action"
import { definePlayground, type Values } from "../types"

const SYSTEM = ["Arial", "Courier New", "Georgia", "Helvetica", "Verdana"]
const LOADED = ["Inter Variable"]
const FAMILIES = [...SYSTEM, ...LOADED].sort()
const GROUPS = [
  { label: "In this app", families: LOADED },
  { label: "On this computer", families: SYSTEM },
]

const controls = {
  grouped: { type: "boolean", label: "Groups", default: false },
  weight: { type: "boolean", label: "Weight picker", default: true },
  mixed: { type: "boolean", label: "Mixed", default: false },
  inherited: { type: "boolean", label: "Inherited", default: false },
  hoverAction: { type: "boolean", label: "Reset action", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

// The sample under the pickers is set in what they say.
function Preview({
  grouped,
  weight: withWeight,
  mixed,
  inherited,
  hoverAction,
  disabled,
}: Values<typeof controls>) {
  const [family, setFamily] = React.useState<string | null>(
    mixed ? null : "Georgia"
  )
  const [weight, setWeight] = React.useState<number | null>(mixed ? null : 400)
  return (
    <div className="flex w-full max-w-80 flex-col gap-4">
      <div className="flex gap-2">
        <FontFamilyPicker
          {...(grouped ? { groups: GROUPS } : { families: FAMILIES })}
          value={family}
          onValueChange={setFamily}
          inherited={inherited}
          hoverAction={hoverAction && resetAction(() => setFamily("Arial"))}
          disabled={disabled}
        />
        {withWeight && (
          <FontWeightPicker
            value={weight}
            onValueChange={setWeight}
            inherited={inherited}
            hoverAction={hoverAction && resetAction(() => setWeight(400))}
            disabled={disabled}
            className="w-32 shrink-0"
          />
        )}
      </div>
      <p
        data-testid="font-sample"
        className="text-title"
        style={{
          fontFamily: family ? `"${family}"` : undefined,
          fontWeight: weight ?? undefined,
        }}
      >
        The quick brown fox jumps over the lazy dog
      </p>
    </div>
  )
}

export default definePlayground({
  controls,
  render(values) {
    return <Preview key={String(values.mixed)} {...values} />
  },
  code({ grouped, weight, inherited, hoverAction, disabled }) {
    const off = [
      ...(inherited ? ["inherited"] : []),
      ...(hoverAction ? [resetActionCode] : []),
      ...(disabled ? ["disabled"] : []),
    ]
    return [
      jsxElement(
        "FontFamilyPicker",
        [
          grouped ? "groups={groups}" : "families={families}",
          "value={family}",
          "onValueChange={setFamily}",
          ...off,
        ],
        []
      ),
      ...(weight
        ? [
            jsxElement(
              "FontWeightPicker",
              [
                "value={weight}",
                "onValueChange={setWeight}",
                ...off,
                jsxProp("className", "w-32 shrink-0"),
              ],
              []
            ),
          ]
        : []),
    ].join("\n")
  },
})
