import * as React from "react"
import { StarIcon } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@amit-kap/glaze/components/alert-dialog"
import { Button } from "@amit-kap/glaze/components/button"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  size: {
    type: "enum",
    label: "Size",
    options: ["sm", "default"],
    default: "default",
  },
  title: { type: "text", label: "Title", default: "Delete this project?" },
  description: {
    type: "text",
    label: "Description",
    default: "This cannot be undone.",
    multiline: true,
  },
  action: { type: "text", label: "Action", default: "Continue" },
  icon: { type: "boolean", label: "Icon", default: false },
  destructive: { type: "boolean", label: "Destructive", default: false },
} as const

function Preview(values: Values<typeof controls>) {
  const { size, title, description, action, icon, destructive } = values
  const [open, setOpen] = React.useState(false)
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="outline" />}>
        Show dialog
      </AlertDialogTrigger>
      <AlertDialogContent size={size}>
        <AlertDialogHeader>
          {icon && (
            <AlertDialogMedia>
              <StarIcon />
            </AlertDialogMedia>
          )}
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={destructive ? "destructive" : "default"}
            onClick={() => setOpen(false)}
          >
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default definePlayground({
  controls,
  render: (values) => <Preview {...values} />,
  code(values) {
    const { size, title, description, action, icon, destructive } = values
    return jsxElement(
      "AlertDialog",
      ["open={open}", "onOpenChange={setOpen}"],
      [
        jsxElement(
          "AlertDialogTrigger",
          ['render={<Button variant="outline" />}'],
          ["Show dialog"]
        ),
        jsxElement(
          "AlertDialogContent",
          size === "default" ? [] : [jsxProp("size", size)],
          [
            jsxElement(
              "AlertDialogHeader",
              [],
              [
                ...(icon
                  ? [jsxElement("AlertDialogMedia", [], ["<StarIcon />"])]
                  : []),
                jsxElement("AlertDialogTitle", [], [jsxText(title)]),
                jsxElement(
                  "AlertDialogDescription",
                  [],
                  [jsxText(description)]
                ),
              ]
            ),
            jsxElement(
              "AlertDialogFooter",
              [],
              [
                jsxElement("AlertDialogCancel", [], ["Cancel"]),
                jsxElement(
                  "AlertDialogAction",
                  [
                    ...(destructive ? [jsxProp("variant", "destructive")] : []),
                    "onClick={() => setOpen(false)}",
                  ],
                  [jsxText(action)]
                ),
              ]
            ),
          ]
        ),
      ]
    )
  },
})
