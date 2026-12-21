import { Button } from "@amit-kap/glaze/components/button"
import { Toaster, toast } from "@amit-kap/glaze/components/toast"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const controls = {
  type: {
    type: "enum",
    label: "Type",
    options: ["default", "success", "info", "warning", "error", "loading"],
    default: "default",
  },
  title: { type: "text", label: "Title", default: "Event created" },
  description: {
    type: "text",
    label: "Description",
    default: "Sunday, December 3 at 9:00 AM",
    multiline: true,
  },
  action: { type: "boolean", label: "Action", default: false },
} as const

export default definePlayground({
  controls,
  render({ type, title, description, action }) {
    return (
      <>
        <Button
          variant="outline"
          onClick={() =>
            toast.add({
              title,
              description,
              type: type === "default" ? undefined : type,
              actionProps: action ? { children: "Undo" } : undefined,
            })
          }
        >
          Show toast
        </Button>
        {/* The app leaves its own out on this page (app.tsx). */}
        <Toaster />
      </>
    )
  },
  code({ type, title, description, action }) {
    const options = [
      `title: ${JSON.stringify(title)},`,
      ...(description ? [`description: ${JSON.stringify(description)},`] : []),
      ...(type === "default" ? [] : [`type: "${type}",`]),
      ...(action ? ['actionProps: { children: "Undo" },'] : []),
    ]
    return jsxElement(
      "",
      [],
      [
        "<Toaster />",
        jsxElement(
          "Button",
          [
            jsxProp("variant", "outline"),
            `onClick={() =>\n    toast.add({\n      ${options.join("\n      ")}\n    })\n  }`,
          ],
          ["Show toast"]
        ),
      ]
    )
  },
})
