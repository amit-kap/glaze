import * as React from "react"
import { StarIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@amit-kap/glaze/components/command"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const NAMES = [
  "Calendar",
  "Search emoji",
  "Calculator",
  "Profile",
  "Billing",
  "Settings",
  "Inbox",
  "Help",
]

const controls = {
  count: { type: "number", label: "Items", default: 4, min: 2, max: 8 },
  placeholder: {
    type: "text",
    label: "Placeholder",
    default: "Type a command or search...",
  },
  icon: { type: "boolean", label: "Icon", default: false },
  shortcuts: { type: "boolean", label: "Shortcuts", default: false },
  heading: { type: "boolean", label: "Heading", default: true },
  dialog: { type: "boolean", label: "In a dialog", default: false },
} as const

function Menu(values: Values<typeof controls>) {
  const { count, placeholder, icon, shortcuts, heading } = values
  return (
    <Command className="border">
      <CommandInput placeholder={placeholder} />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading={heading ? "Suggestions" : undefined}>
          {NAMES.slice(0, count).map((name, index) => (
            <CommandItem key={name}>
              {icon && <StarIcon />}
              {name}
              {shortcuts && <CommandShortcut>⌘{index + 1}</CommandShortcut>}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

function Preview(values: Values<typeof controls>) {
  const [open, setOpen] = React.useState(false)
  if (!values.dialog)
    return (
      <div className="w-80">
        <Menu {...values} />
      </div>
    )
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open command menu
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Menu {...values} />
      </CommandDialog>
    </>
  )
}

export default definePlayground({
  controls,
  render: (values) => <Preview {...values} />,
  code(values) {
    const { count, placeholder, icon, shortcuts, heading, dialog } = values
    const menu = jsxElement(
      "Command",
      [jsxProp("className", "border")],
      [
        jsxElement(
          "CommandInput",
          placeholder ? [jsxProp("placeholder", placeholder)] : [],
          []
        ),
        jsxElement(
          "CommandList",
          [],
          [
            jsxElement("CommandEmpty", [], ["No results found."]),
            jsxElement(
              "CommandGroup",
              heading ? [jsxProp("heading", "Suggestions")] : [],
              NAMES.slice(0, count).map((name, index) =>
                jsxElement(
                  "CommandItem",
                  [],
                  [
                    ...(icon ? ["<StarIcon />"] : []),
                    name,
                    ...(shortcuts
                      ? [jsxElement("CommandShortcut", [], [`⌘${index + 1}`])]
                      : []),
                  ]
                )
              )
            ),
          ]
        ),
      ]
    )
    if (!dialog) return menu
    const button = jsxElement(
      "Button",
      [jsxProp("variant", "outline"), "onClick={() => setOpen(true)}"],
      ["Open command menu"]
    )
    const window = jsxElement(
      "CommandDialog",
      ["open={open}", "onOpenChange={setOpen}"],
      [menu]
    )
    return jsxElement("", [], [button, window])
  },
})
