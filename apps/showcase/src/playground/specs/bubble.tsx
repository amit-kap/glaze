import { StarIcon } from "lucide-react"

import {
  Bubble,
  BubbleContent,
  BubbleReactions,
} from "@amit-kap/glaze/components/bubble"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Value } from "../types"

const reacted = (values: Record<string, Value>) => values.reactions as boolean

const controls = {
  variant: {
    type: "enum",
    label: "Variant",
    options: [
      "default",
      "secondary",
      "muted",
      "tinted",
      "outline",
      "ghost",
      "destructive",
    ],
    default: "default",
  },
  align: {
    type: "enum",
    label: "Align",
    options: ["start", "end"],
    default: "start",
  },
  text: {
    type: "text",
    label: "Text",
    default: "Can we ship this today?",
    multiline: true,
  },
  side: {
    type: "enum",
    label: "Reaction side",
    options: ["top", "bottom"],
    default: "bottom",
    when: reacted,
  },
  reactionAlign: {
    type: "enum",
    label: "Reaction align",
    options: ["start", "end"],
    default: "end",
    when: reacted,
  },
  reactions: { type: "boolean", label: "Reactions", default: false },
  icon: {
    type: "boolean",
    label: "Icon",
    default: false,
    when: reacted,
  },
} as const

export default definePlayground({
  controls,
  render({ variant, align, text, side, reactionAlign, reactions, icon }) {
    return (
      // A column, so the bubble's own side shows.
      <div className="flex w-full max-w-sm flex-col">
        <Bubble variant={variant} align={align}>
          <BubbleContent>{text}</BubbleContent>
          {reactions && (
            <BubbleReactions
              side={side}
              align={reactionAlign}
              role="img"
              aria-label="Reaction"
            >
              {icon ? <StarIcon className="size-(--icon-size)" /> : "👍"}
            </BubbleReactions>
          )}
        </Bubble>
      </div>
    )
  },
  code({ variant, align, text, side, reactionAlign, reactions, icon }) {
    return jsxElement(
      "Bubble",
      [
        ...(variant === "default" ? [] : [jsxProp("variant", variant)]),
        ...(align === "start" ? [] : [jsxProp("align", align)]),
      ],
      [
        jsxElement("BubbleContent", [], [jsxText(text)]),
        ...(reactions
          ? [
              jsxElement(
                "BubbleReactions",
                [
                  ...(side === "bottom" ? [] : [jsxProp("side", side)]),
                  ...(reactionAlign === "end"
                    ? []
                    : [jsxProp("align", reactionAlign)]),
                  jsxProp("role", "img"),
                  jsxProp("aria-label", "Reaction"),
                ],
                [icon ? '<StarIcon className="size-(--icon-size)" />' : "👍"]
              ),
            ]
          : []),
      ]
    )
  },
})
