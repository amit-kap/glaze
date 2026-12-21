import { PlusIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { PanelSection } from "@amit-kap/glaze/components/panel-section"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Values } from "../types"

const MORE = ["Fill", "Shadow", "Border"]
const BODY = "px-(--panel-padding) pb-3 text-caption text-muted-foreground"

const controls = {
  title: { type: "text", label: "First title", default: "Position" },
  count: { type: "number", label: "Sections", default: 3, min: 2, max: 4 },
  open: { type: "boolean", label: "Open", default: true },
  actions: { type: "boolean", label: "Actions", default: false },
  divided: { type: "boolean", label: "Dividers", default: true },
} as const

const titlesOf = ({ title, count }: Values<typeof controls>) => [
  title,
  ...MORE.slice(0, count - 1),
]

export default definePlayground({
  controls,
  render(values) {
    const { open, actions, divided } = values
    return (
      // Every section may close: the frame holds its place.
      <div className="h-80 w-64">
        <div className="overflow-hidden rounded-container border bg-sidebar">
          {titlesOf(values).map((title, index) => (
            <PanelSection
              key={`${index} ${open}`}
              title={title}
              defaultOpen={open}
              // The first has nothing above it to be divided from.
              divided={divided && index > 0}
              actions={
                actions ? (
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Add to ${title}`}
                  >
                    <PlusIcon />
                  </Button>
                ) : undefined
              }
            >
              <p className={BODY}>Nothing added yet.</p>
            </PanelSection>
          ))}
        </div>
      </div>
    )
  },
  code(values) {
    const { open, actions, divided } = values
    return titlesOf(values)
      .map((title, index) =>
        jsxElement(
          "PanelSection",
          [
            jsxProp("title", title),
            ...(open ? [] : ["defaultOpen={false}"]),
            ...(divided && index > 0 ? [] : ["divided={false}"]),
            ...(actions
              ? [
                  `actions={\n    <Button variant="ghost" size="icon-xs" aria-label={${JSON.stringify(`Add to ${title}`)}}>\n      <PlusIcon />\n    </Button>\n  }`,
                ]
              : []),
          ],
          [
            jsxElement(
              "p",
              [jsxProp("className", BODY)],
              [jsxText("Nothing added yet.")]
            ),
          ]
        )
      )
      .join("\n")
  },
})
