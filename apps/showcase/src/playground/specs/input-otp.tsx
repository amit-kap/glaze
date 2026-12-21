import * as React from "react"

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@amit-kap/glaze/components/input-otp"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  groups: {
    type: "enum",
    label: "Groups",
    options: ["1", "2", "3"],
    names: { "1": "One", "2": "Two", "3": "Three" },
    default: "1",
  },
  length: { type: "number", label: "Slots", default: 6, min: 4, max: 8 },
  digits: { type: "boolean", label: "Digits only", default: false },
  invalid: { type: "boolean", label: "Invalid", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

const DIGITS = "^\\d+$"

// The slots in order, shared as evenly as they go between the groups.
function groupsOf({ length, groups }: Values<typeof controls>) {
  const count = Number(groups)
  const slots = Array.from({ length }, (_, index) => index)
  return Array.from({ length: count }, (_, group) =>
    slots.slice(
      Math.ceil((group * length) / count),
      Math.ceil(((group + 1) * length) / count)
    )
  )
}

export default definePlayground({
  controls,
  render(values) {
    const { length, digits, invalid, disabled } = values
    return (
      <InputOTP
        // What was typed may not fit the new length or pattern.
        key={`${length} ${digits}`}
        maxLength={length}
        pattern={digits ? DIGITS : undefined}
        disabled={disabled}
        aria-label="Example"
      >
        {groupsOf(values).map((slots, group) => (
          <React.Fragment key={group}>
            {group > 0 && <InputOTPSeparator />}
            <InputOTPGroup>
              {slots.map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  aria-invalid={invalid || undefined}
                />
              ))}
            </InputOTPGroup>
          </React.Fragment>
        ))}
      </InputOTP>
    )
  },
  code(values) {
    const { length, digits, invalid, disabled } = values
    const children = groupsOf(values).flatMap((slots, group) => [
      ...(group > 0 ? ["<InputOTPSeparator />"] : []),
      jsxElement(
        "InputOTPGroup",
        [],
        slots.map((index) =>
          jsxElement(
            "InputOTPSlot",
            [`index={${index}}`, ...(invalid ? ["aria-invalid"] : [])],
            []
          )
        )
      ),
    ])
    return jsxElement(
      "InputOTP",
      [
        `maxLength={${length}}`,
        ...(digits ? [jsxProp("pattern", DIGITS)] : []),
        ...(disabled ? ["disabled"] : []),
      ],
      children
    )
  },
})
