import { ContrastBadge } from "@amit-kap/glaze/components/contrast-badge"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

// Colors as data: the pair being judged, not the page's theme.
const controls = {
  foreground: {
    type: "enum",
    label: "Text",
    options: ["#111827", "#6B7280", "#3B82F6", "#FFFFFF"],
    names: {
      "#111827": "Ink",
      "#6B7280": "Gray",
      "#3B82F6": "Blue",
      "#FFFFFF": "White",
    },
    default: "#111827",
  },
  background: {
    type: "enum",
    label: "Background",
    options: ["#FFFFFF", "#FDE68A", "#3B82F6", "#111827"],
    names: {
      "#FFFFFF": "White",
      "#FDE68A": "Sand",
      "#3B82F6": "Blue",
      "#111827": "Ink",
    },
    default: "#FFFFFF",
  },
} as const

const BOX = "flex items-center gap-4 rounded-container border p-6"

export default definePlayground({
  controls,
  render({ foreground, background }) {
    return (
      <div
        className={BOX}
        style={{ color: foreground, backgroundColor: background }}
      >
        <span className="text-title font-strong">Sample text</span>
        <ContrastBadge foreground={foreground} background={background} />
      </div>
    )
  },
  code({ foreground, background }) {
    return jsxElement(
      "div",
      [
        jsxProp("className", BOX),
        `style={{ color: "${foreground}", backgroundColor: "${background}" }}`,
      ],
      [
        jsxElement(
          "span",
          [jsxProp("className", "text-title font-strong")],
          ["Sample text"]
        ),
        jsxElement(
          "ContrastBadge",
          [
            jsxProp("foreground", foreground),
            jsxProp("background", background),
          ],
          []
        ),
      ]
    )
  },
})
