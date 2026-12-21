import { StarIcon } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@amit-kap/glaze/components/input-group"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  size: {
    type: "enum",
    label: "Size",
    options: ["xs", "default", "lg"],
    default: "default",
  },
  align: {
    type: "enum",
    label: "Addon side",
    options: ["inline-start", "inline-end", "block-start", "block-end"],
    names: {
      "inline-start": "Start",
      "inline-end": "End",
      "block-start": "Top",
      "block-end": "Bottom",
    },
    default: "inline-start",
  },
  text: { type: "text", label: "Addon text", default: "https://" },
  placeholder: { type: "text", label: "Placeholder", default: "example.com" },
  icon: { type: "boolean", label: "Icon", default: false },
  button: { type: "boolean", label: "Button", default: false },
  multiline: { type: "boolean", label: "Multiline", default: false },
  invalid: { type: "boolean", label: "Invalid", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

// The button goes at the end: beside one line of text, under several.
const buttonSide = ({ multiline }: Values<typeof controls>) =>
  multiline ? ("block-end" as const) : ("inline-end" as const)

export default definePlayground({
  controls,
  render(values) {
    const { size, align, text, placeholder } = values
    const { icon, button, multiline, invalid, disabled } = values
    const Control = multiline ? InputGroupTextarea : InputGroupInput
    return (
      <div className="w-full max-w-80">
        <InputGroup size={size} data-disabled={disabled || undefined}>
          <Control
            placeholder={placeholder}
            aria-label="Example"
            aria-invalid={invalid || undefined}
            disabled={disabled}
          />
          {(icon || text) && (
            <InputGroupAddon align={align}>
              {icon && <StarIcon />}
              {text && <InputGroupText>{text}</InputGroupText>}
            </InputGroupAddon>
          )}
          {button && (
            <InputGroupAddon align={buttonSide(values)}>
              <InputGroupButton disabled={disabled}>Copy</InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
      </div>
    )
  },
  code(values) {
    const { size, align, text, placeholder } = values
    const { icon, button, multiline, invalid, disabled } = values
    const addon = (side: string, children: string[]) =>
      jsxElement(
        "InputGroupAddon",
        side === "inline-start" ? [] : [jsxProp("align", side)],
        children
      )
    const children = [
      jsxElement(
        multiline ? "InputGroupTextarea" : "InputGroupInput",
        [
          ...(placeholder ? [jsxProp("placeholder", placeholder)] : []),
          ...(invalid ? ["aria-invalid"] : []),
          ...(disabled ? ["disabled"] : []),
        ],
        []
      ),
    ]
    if (icon || text)
      children.push(
        addon(align, [
          ...(icon ? ["<StarIcon />"] : []),
          ...(text ? [jsxElement("InputGroupText", [], [jsxText(text)])] : []),
        ])
      )
    if (button)
      children.push(
        addon(buttonSide(values), [
          jsxElement("InputGroupButton", disabled ? ["disabled"] : [], [
            "Copy",
          ]),
        ])
      )
    return jsxElement(
      "InputGroup",
      [
        ...(size === "default" ? [] : [jsxProp("size", size)]),
        ...(disabled ? ["data-disabled"] : []),
      ],
      children
    )
  },
})
