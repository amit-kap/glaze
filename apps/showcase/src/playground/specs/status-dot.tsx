import { StatusDot } from "@amit-kap/glaze/components/status-dot"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const NAMES = {
  active: "Active",
  busy: "Busy",
  paused: "Paused",
  waiting: "Waiting",
  off: "Off",
  error: "Error",
}

const controls = {
  state: {
    type: "enum",
    label: "State",
    options: ["active", "busy", "paused", "waiting", "off", "error"],
    default: "active",
  },
  text: { type: "boolean", label: "Text beside it", default: true },
} as const

const ROW = "inline-flex items-center gap-2 text-body"

export default definePlayground({
  controls,
  render({ state, text }) {
    if (!text) return <StatusDot state={state} label={NAMES[state]} />
    return (
      <span className={ROW}>
        <StatusDot state={state} />
        {NAMES[state]}
      </span>
    )
  },
  code({ state, text }) {
    const props = [jsxProp("state", state)]
    if (!text)
      return jsxElement(
        "StatusDot",
        [...props, jsxProp("label", NAMES[state])],
        []
      )
    return jsxElement(
      "span",
      [jsxProp("className", ROW)],
      [jsxElement("StatusDot", props, []), NAMES[state]]
    )
  },
})
