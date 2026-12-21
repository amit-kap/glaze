import { StarIcon } from "lucide-react"

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@amit-kap/glaze/components/alert"
import { Button } from "@amit-kap/glaze/components/button"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground } from "../types"

const controls = {
  variant: {
    type: "enum",
    label: "Variant",
    options: ["default", "destructive"],
    default: "default",
  },
  title: { type: "text", label: "Title", default: "Heads up" },
  description: {
    type: "text",
    label: "Description",
    default: "Your changes are saved as you type.",
    multiline: true,
  },
  icon: { type: "boolean", label: "Icon", default: true },
  action: { type: "boolean", label: "Action", default: false },
} as const

export default definePlayground({
  controls,
  render({ variant, title, description, icon, action }) {
    return (
      <Alert variant={variant} className="max-w-120">
        {icon && <StarIcon />}
        <AlertTitle>{title}</AlertTitle>
        {description && <AlertDescription>{description}</AlertDescription>}
        {action && (
          <AlertAction>
            <Button size="xs" variant="outline">
              Undo
            </Button>
          </AlertAction>
        )}
      </Alert>
    )
  },
  code({ variant, title, description, icon, action }) {
    return jsxElement(
      "Alert",
      [
        ...(variant === "default" ? [] : [jsxProp("variant", variant)]),
        jsxProp("className", "max-w-120"),
      ],
      [
        ...(icon ? ["<StarIcon />"] : []),
        jsxElement("AlertTitle", [], [jsxText(title)]),
        ...(description
          ? [jsxElement("AlertDescription", [], [jsxText(description)])]
          : []),
        ...(action
          ? [
              jsxElement(
                "AlertAction",
                [],
                [
                  jsxElement(
                    "Button",
                    [jsxProp("size", "xs"), jsxProp("variant", "outline")],
                    ["Undo"]
                  ),
                ]
              ),
            ]
          : []),
      ]
    )
  },
})
