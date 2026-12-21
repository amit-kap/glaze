import { Button } from "@amit-kap/glaze/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@amit-kap/glaze/components/dialog"
import { jsxElement, jsxText } from "../code"
import { definePlayground, type Value } from "../types"

const controls = {
  title: { type: "text", label: "Title", default: "Edit profile" },
  description: {
    type: "text",
    label: "Description",
    default: "Make changes to your profile here.",
    multiline: true,
  },
  closeButton: { type: "boolean", label: "Close button", default: true },
  footer: { type: "boolean", label: "Footer", default: true },
  footerClose: {
    type: "boolean",
    label: "Close in footer",
    default: false,
    when: (values: Record<string, Value>) => values.footer as boolean,
  },
} as const

export default definePlayground({
  controls,
  render({ title, description, closeButton, footer, footerClose }) {
    return (
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          Open dialog
        </DialogTrigger>
        <DialogContent showCloseButton={closeButton}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          {footer && (
            <DialogFooter showCloseButton={footerClose}>
              <Button>Save changes</Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    )
  },
  code({ title, description, closeButton, footer, footerClose }) {
    return jsxElement(
      "Dialog",
      [],
      [
        jsxElement(
          "DialogTrigger",
          ['render={<Button variant="outline" />}'],
          ["Open dialog"]
        ),
        jsxElement(
          "DialogContent",
          closeButton ? [] : ["showCloseButton={false}"],
          [
            jsxElement(
              "DialogHeader",
              [],
              [
                jsxElement("DialogTitle", [], [jsxText(title)]),
                jsxElement("DialogDescription", [], [jsxText(description)]),
              ]
            ),
            ...(footer
              ? [
                  jsxElement(
                    "DialogFooter",
                    footerClose ? ["showCloseButton"] : [],
                    [jsxElement("Button", [], ["Save changes"])]
                  ),
                ]
              : []),
          ]
        ),
      ]
    )
  },
})
