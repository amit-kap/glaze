import { Button } from "@amit-kap/glaze/components/button"
import { Spinner } from "@amit-kap/glaze/components/spinner"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Value } from "../types"

const SIZES = { "3": "size-3", "4": "size-4", "6": "size-6", "8": "size-8" }

const controls = {
  size: {
    type: "enum",
    label: "Size",
    options: ["3", "4", "6", "8"],
    names: { "3": "12px", "4": "16px", "6": "24px", "8": "32px" },
    default: "4",
    // A button sizes its own spinner.
    when: (values: Record<string, Value>) => !values.button,
  },
  label: { type: "text", label: "Label", default: "Loading" },
  delayed: { type: "boolean", label: "Delayed", default: false },
  button: { type: "boolean", label: "In a button", default: false },
} as const

export default definePlayground({
  controls,
  render({ size, label, delayed, button }) {
    const spinner = (
      <Spinner
        // A fresh one waits again.
        key={String(delayed)}
        label={label || "Loading"}
        delayed={delayed}
        className={button || size === "4" ? undefined : SIZES[size]}
        data-icon={button ? "inline-start" : undefined}
      />
    )
    if (!button)
      return (
        <div className="flex size-8 items-center justify-center">{spinner}</div>
      )
    return (
      <Button disabled>
        {spinner}
        Please wait
      </Button>
    )
  },
  code({ size, label, delayed, button }) {
    const spinner = jsxElement(
      "Spinner",
      [
        ...(label && label !== "Loading" ? [jsxProp("label", label)] : []),
        ...(delayed ? ["delayed"] : []),
        ...(button || size === "4" ? [] : [jsxProp("className", SIZES[size])]),
        ...(button ? [jsxProp("data-icon", "inline-start")] : []),
      ],
      []
    )
    return button
      ? jsxElement("Button", ["disabled"], [spinner, "Please wait"])
      : spinner
  },
})
