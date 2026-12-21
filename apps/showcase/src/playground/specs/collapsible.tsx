import { ChevronsUpDownIcon, StarIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amit-kap/glaze/components/collapsible"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const REPOS = [
  "base-ui",
  "tailwindcss",
  "lucide",
  "embla-carousel",
  "react",
  "vite",
]

const ROW = "rounded-control border px-3 py-2 text-body"

const controls = {
  count: { type: "number", label: "Hidden rows", default: 3, min: 2, max: 6 },
  open: { type: "boolean", label: "Open", default: false },
  icon: { type: "boolean", label: "Icon", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

export default definePlayground({
  controls,
  render({ count, open, icon, disabled }) {
    return (
      // The frame keeps its height, so the trigger does not move.
      <div className="h-80 w-full max-w-xs">
        <Collapsible
          key={String(open)}
          defaultOpen={open}
          disabled={disabled}
          className="flex flex-col gap-2"
        >
          <CollapsibleTrigger
            render={<Button variant="outline" className="justify-between" />}
          >
            <span className="flex items-center gap-2">
              {icon && <StarIcon />}
              Starred repositories
            </span>
            <ChevronsUpDownIcon />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="flex flex-col gap-2">
              {REPOS.slice(0, count).map((repo) => (
                <div key={repo} className={ROW}>
                  {repo}
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    )
  },
  code({ count, open, icon, disabled }) {
    return jsxElement(
      "Collapsible",
      [
        ...(open ? ["defaultOpen"] : []),
        ...(disabled ? ["disabled"] : []),
        jsxProp("className", "flex flex-col gap-2"),
      ],
      [
        jsxElement(
          "CollapsibleTrigger",
          ['render={<Button variant="outline" className="justify-between" />}'],
          [
            jsxElement(
              "span",
              [jsxProp("className", "flex items-center gap-2")],
              [...(icon ? ["<StarIcon />"] : []), "Starred repositories"]
            ),
            "<ChevronsUpDownIcon />",
          ]
        ),
        jsxElement(
          "CollapsibleContent",
          [],
          [
            jsxElement(
              "div",
              [jsxProp("className", "flex flex-col gap-2")],
              REPOS.slice(0, count).map((repo) =>
                jsxElement("div", [jsxProp("className", ROW)], [repo])
              )
            ),
          ]
        ),
      ]
    )
  },
})
