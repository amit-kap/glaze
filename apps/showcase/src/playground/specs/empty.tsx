import { StarIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@amit-kap/glaze/components/empty"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Value } from "../types"

const controls = {
  media: {
    type: "enum",
    label: "Icon style",
    options: ["default", "icon"],
    names: { default: "Plain", icon: "Boxed" },
    default: "icon",
    when: (values: Record<string, Value>) => values.icon as boolean,
  },
  title: { type: "text", label: "Title", default: "No projects yet" },
  description: {
    type: "text",
    label: "Description",
    default: "Create a project to get started.",
    multiline: true,
  },
  icon: { type: "boolean", label: "Icon", default: true },
  action: { type: "boolean", label: "Action", default: true },
  border: { type: "boolean", label: "Border", default: false },
} as const

export default definePlayground({
  controls,
  render({ media, title, description, icon, action, border }) {
    return (
      <Empty className={border ? "border" : undefined}>
        <EmptyHeader>
          {icon && (
            <EmptyMedia variant={media}>
              <StarIcon />
            </EmptyMedia>
          )}
          <EmptyTitle>{title}</EmptyTitle>
          <EmptyDescription>{description}</EmptyDescription>
        </EmptyHeader>
        {action && (
          <EmptyContent>
            <Button>Create project</Button>
          </EmptyContent>
        )}
      </Empty>
    )
  },
  code({ media, title, description, icon, action, border }) {
    return jsxElement("Empty", border ? [jsxProp("className", "border")] : [], [
      jsxElement(
        "EmptyHeader",
        [],
        [
          ...(icon
            ? [
                jsxElement(
                  "EmptyMedia",
                  media === "default" ? [] : [jsxProp("variant", media)],
                  ["<StarIcon />"]
                ),
              ]
            : []),
          jsxElement("EmptyTitle", [], [jsxText(title)]),
          jsxElement("EmptyDescription", [], [jsxText(description)]),
        ]
      ),
      ...(action
        ? [
            jsxElement(
              "EmptyContent",
              [],
              [jsxElement("Button", [], ["Create project"])]
            ),
          ]
        : []),
    ])
  },
})
