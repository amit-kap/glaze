import * as React from "react"

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@amit-kap/glaze/components/resizable"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const NAMES = ["One", "Two", "Three", "Four"]
const PANEL = "flex h-full items-center justify-center font-strong"

const controls = {
  orientation: {
    type: "enum",
    label: "Orientation",
    options: ["horizontal", "vertical"],
    names: { horizontal: "Row", vertical: "Column" },
    default: "horizontal",
  },
  count: { type: "number", label: "Panels", default: 2, min: 2, max: 4 },
  withHandle: { type: "boolean", label: "Grip", default: true },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

export default definePlayground({
  controls,
  render({ orientation, count, withHandle, disabled }) {
    return (
      <div className="h-64 w-full max-w-md">
        <ResizablePanelGroup
          // The panels keep the sizes they were given.
          key={`${orientation} ${count}`}
          orientation={orientation}
          disabled={disabled}
          className="rounded-control border"
        >
          {NAMES.slice(0, count).map((name, index) => (
            <React.Fragment key={name}>
              {index > 0 && <ResizableHandle withHandle={withHandle} />}
              <ResizablePanel minSize="10%">
                <div className={PANEL}>{name}</div>
              </ResizablePanel>
            </React.Fragment>
          ))}
        </ResizablePanelGroup>
      </div>
    )
  },
  code({ orientation, count, withHandle, disabled }) {
    return jsxElement(
      "ResizablePanelGroup",
      [
        // The primitive's own default is a row.
        ...(orientation === "horizontal"
          ? []
          : [jsxProp("orientation", orientation)]),
        ...(disabled ? ["disabled"] : []),
        jsxProp("className", "rounded-control border"),
      ],
      NAMES.slice(0, count).flatMap((name, index) => [
        ...(index > 0
          ? [
              jsxElement(
                "ResizableHandle",
                withHandle ? ["withHandle"] : [],
                []
              ),
            ]
          : []),
        jsxElement(
          "ResizablePanel",
          [jsxProp("minSize", "10%")],
          [jsxElement("div", [jsxProp("className", PANEL)], [name])]
        ),
      ])
    )
  },
})
