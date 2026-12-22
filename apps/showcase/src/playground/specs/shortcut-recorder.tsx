import * as React from "react"

import {
  ShortcutRecorder,
  shortcutKeys,
  type ShortcutRecorderProps,
} from "@amit-kap/glaze/components/shortcut-recorder"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const controls = {
  variant: {
    type: "enum",
    label: "Variant",
    options: ["outline", "ghost"],
    names: { outline: "Outline", ghost: "Ghost" },
    default: "outline",
  },
  size: {
    type: "enum",
    label: "Size",
    options: ["xs", "default", "lg"],
    default: "default",
  },
  empty: { type: "boolean", label: "No shortcut", default: false },
  invalid: { type: "boolean", label: "Invalid", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

function Preview({
  empty,
  ...props
}: Pick<ShortcutRecorderProps, "variant" | "size" | "disabled"> & {
  empty: boolean
  "aria-invalid": boolean
}) {
  const [keys, setKeys] = React.useState(empty ? [] : ["⌘", "K"])
  const [recording, setRecording] = React.useState(false)
  return (
    <ShortcutRecorder
      {...props}
      label="Search"
      keys={keys}
      recording={recording}
      onRecordingChange={setRecording}
      onStroke={(stroke) => {
        setKeys(shortcutKeys(stroke))
        setRecording(false)
      }}
      onClear={() => {
        setKeys([])
        setRecording(false)
      }}
    />
  )
}

export default definePlayground({
  controls,
  render({ variant, size, empty, invalid, disabled }) {
    return (
      <Preview
        key={String(empty)}
        variant={variant}
        size={size}
        empty={empty}
        aria-invalid={invalid}
        disabled={disabled}
      />
    )
  },
  code({ variant, size, empty, invalid, disabled }) {
    const state = `const [keys, setKeys] = useState<string[]>(${
      empty ? "[]" : '["⌘", "K"]'
    })
const [recording, setRecording] = useState(false)`
    const recorder = jsxElement(
      "ShortcutRecorder",
      [
        jsxProp("label", "Search"),
        "keys={keys}",
        "recording={recording}",
        "onRecordingChange={setRecording}",
        `onStroke={(stroke) => {
    setKeys(shortcutKeys(stroke))
    setRecording(false)
  }}`,
        `onClear={() => {
    setKeys([])
    setRecording(false)
  }}`,
        ...(variant === "outline" ? [] : [jsxProp("variant", variant)]),
        ...(size === "default" ? [] : [jsxProp("size", size)]),
        ...(invalid ? ["aria-invalid"] : []),
        ...(disabled ? ["disabled"] : []),
      ],
      []
    )
    return `${state}\n\n${recorder}`
  },
})
