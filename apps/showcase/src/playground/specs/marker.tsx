import { StarIcon } from "lucide-react"

import {
  Marker,
  MarkerContent,
  MarkerIcon,
} from "@amit-kap/glaze/components/marker"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground } from "../types"

const controls = {
  variant: {
    type: "enum",
    label: "Variant",
    options: ["default", "separator", "border"],
    default: "default",
  },
  text: { type: "text", label: "Text", default: "Explored 4 files" },
  shimmer: { type: "boolean", label: "Shimmer", default: false },
  icon: { type: "boolean", label: "Icon", default: true },
} as const

export default definePlayground({
  controls,
  render({ variant, text, shimmer, icon }) {
    return (
      <Marker variant={variant} className="max-w-sm">
        {icon && (
          <MarkerIcon>
            <StarIcon />
          </MarkerIcon>
        )}
        <MarkerContent className={shimmer ? "shimmer" : undefined}>
          {text}
        </MarkerContent>
      </Marker>
    )
  },
  code({ variant, text, shimmer, icon }) {
    return jsxElement(
      "Marker",
      variant === "default" ? [] : [jsxProp("variant", variant)],
      [
        ...(icon ? [jsxElement("MarkerIcon", [], ["<StarIcon />"])] : []),
        jsxElement(
          "MarkerContent",
          shimmer ? [jsxProp("className", "shimmer")] : [],
          [jsxText(text)]
        ),
      ]
    )
  },
})
