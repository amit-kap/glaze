import { Button } from "@amit-kap/glaze/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@amit-kap/glaze/components/card"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground } from "../types"

const controls = {
  size: {
    type: "enum",
    label: "Size",
    options: ["sm", "default"],
    default: "default",
  },
  title: { type: "text", label: "Title", default: "Project settings" },
  description: { type: "boolean", label: "Description", default: true },
  action: { type: "boolean", label: "Action", default: false },
  footer: { type: "boolean", label: "Footer", default: true },
} as const

export default definePlayground({
  controls,
  render({ size, title, description, action, footer }) {
    return (
      <Card size={size} className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && (
            <CardDescription>Change how your project works.</CardDescription>
          )}
          {action && (
            <CardAction>
              <Button variant="link">Help</Button>
            </CardAction>
          )}
        </CardHeader>
        <CardContent>
          Only members of the team can see this project.
        </CardContent>
        {footer && (
          <CardFooter className="justify-end gap-2">
            <Button variant="outline">Cancel</Button>
            <Button>Save</Button>
          </CardFooter>
        )}
      </Card>
    )
  },
  code({ size, title, description, action, footer }) {
    return jsxElement(
      "Card",
      [
        ...(size === "default" ? [] : [jsxProp("size", size)]),
        jsxProp("className", "w-full max-w-sm"),
      ],
      [
        jsxElement(
          "CardHeader",
          [],
          [
            jsxElement("CardTitle", [], [jsxText(title)]),
            ...(description
              ? [
                  jsxElement(
                    "CardDescription",
                    [],
                    ["Change how your project works."]
                  ),
                ]
              : []),
            ...(action
              ? [
                  jsxElement(
                    "CardAction",
                    [],
                    [
                      jsxElement(
                        "Button",
                        [jsxProp("variant", "link")],
                        ["Help"]
                      ),
                    ]
                  ),
                ]
              : []),
          ]
        ),
        jsxElement(
          "CardContent",
          [],
          ["Only members of the team can see this project."]
        ),
        ...(footer
          ? [
              jsxElement(
                "CardFooter",
                [jsxProp("className", "justify-end gap-2")],
                [
                  jsxElement(
                    "Button",
                    [jsxProp("variant", "outline")],
                    ["Cancel"]
                  ),
                  "<Button>Save</Button>",
                ]
              ),
            ]
          : []),
      ]
    )
  },
})
