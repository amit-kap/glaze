import { StarIcon } from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@amit-kap/glaze/components/accordion"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const QUESTIONS = [
  ["Is it accessible?", "Yes. It follows the WAI-ARIA design pattern."],
  ["Is it styled?", "Yes. It takes its look from the theme's tokens."],
  [
    "Is it animated?",
    "Yes. The panel opens and closes with the theme's motion.",
  ],
  ["Can it hold more?", "Yes. Any content fits in a panel."],
  ["Does it work by keyboard?", "Yes. Arrow keys move between the titles."],
  ["Can it be turned off?", "Yes. The whole set or one item."],
]

const controls = {
  count: { type: "number", label: "Items", default: 3, min: 2, max: 6 },
  multiple: { type: "boolean", label: "Several open", default: false },
  open: { type: "boolean", label: "First open", default: false },
  icon: { type: "boolean", label: "Icon", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

export default definePlayground({
  controls,
  render({ count, multiple, open, icon, disabled }) {
    return (
      <Accordion
        key={`${multiple} ${open}`}
        multiple={multiple}
        disabled={disabled}
        defaultValue={open ? ["1"] : []}
        className="max-w-sm"
      >
        {QUESTIONS.slice(0, count).map(([question, answer], index) => (
          <AccordionItem key={question} value={String(index + 1)}>
            <AccordionTrigger>
              <span className="flex items-center gap-2">
                {icon && <StarIcon className="size-(--icon-size)" />}
                {question}
              </span>
            </AccordionTrigger>
            <AccordionContent>{answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    )
  },
  code({ count, multiple, open, icon, disabled }) {
    return jsxElement(
      "Accordion",
      [
        ...(multiple ? ["multiple"] : []),
        ...(disabled ? ["disabled"] : []),
        ...(open ? ['defaultValue={["1"]}'] : []),
      ],
      QUESTIONS.slice(0, count).map(([question, answer], index) =>
        jsxElement(
          "AccordionItem",
          [jsxProp("value", String(index + 1))],
          [
            jsxElement(
              "AccordionTrigger",
              [],
              icon
                ? [
                    jsxElement(
                      "span",
                      [jsxProp("className", "flex items-center gap-2")],
                      ['<StarIcon className="size-(--icon-size)" />', question]
                    ),
                  ]
                : [question]
            ),
            jsxElement("AccordionContent", [], [answer]),
          ]
        )
      )
    )
  },
})
