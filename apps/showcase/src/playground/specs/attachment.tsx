import { StarIcon, XIcon } from "lucide-react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "@amit-kap/glaze/components/attachment"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Value, type Values } from "../types"

const SRC =
  "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&auto=format&fit=crop&q=80"
const MORE = ["notes.md", "budget.xlsx", "logo.svg", "agenda.docx"]
const DESCRIPTIONS = {
  idle: "Ready to upload",
  uploading: "Uploading · 64%",
  processing: "Processing…",
  error: "Upload failed",
  done: "PDF · 820 KB",
}

const controls = {
  state: {
    type: "enum",
    label: "State",
    options: ["idle", "uploading", "processing", "error", "done"],
    default: "done",
  },
  size: {
    type: "enum",
    label: "Size",
    options: ["xs", "sm", "default"],
    default: "default",
  },
  orientation: {
    type: "enum",
    label: "Orientation",
    options: ["horizontal", "vertical"],
    names: { horizontal: "Row", vertical: "Column" },
    default: "horizontal",
  },
  name: { type: "text", label: "File name", default: "report.pdf" },
  count: {
    type: "number",
    label: "Files",
    default: 3,
    min: 2,
    max: 5,
    when: (values: Record<string, Value>) => values.group as boolean,
  },
  group: { type: "boolean", label: "Group", default: false },
  image: { type: "boolean", label: "Image", default: false },
  icon: {
    type: "boolean",
    label: "Icon",
    default: true,
    when: (values: Record<string, Value>) => !values.image,
  },
  description: { type: "boolean", label: "Description", default: true },
  action: { type: "boolean", label: "Remove button", default: true },
} as const

const namesOf = ({ name, group, count }: Values<typeof controls>) =>
  group ? [name, ...MORE.slice(0, count - 1)] : [name]

export default definePlayground({
  controls,
  render(values) {
    const { state, size, orientation, group } = values
    const { image, icon, description, action } = values
    const files = namesOf(values).map((name, index) => (
      <Attachment
        key={index}
        state={state}
        size={size}
        orientation={orientation}
      >
        {image ? (
          <AttachmentMedia variant="image">
            <img src={SRC} alt="" />
          </AttachmentMedia>
        ) : (
          icon && (
            <AttachmentMedia>
              <StarIcon />
            </AttachmentMedia>
          )
        )}
        <AttachmentContent>
          <AttachmentTitle>{name}</AttachmentTitle>
          {description && (
            <AttachmentDescription>{DESCRIPTIONS[state]}</AttachmentDescription>
          )}
        </AttachmentContent>
        {action && (
          <AttachmentActions>
            <AttachmentAction aria-label={`Remove ${name}`}>
              <XIcon />
            </AttachmentAction>
          </AttachmentActions>
        )}
      </Attachment>
    ))
    return group ? (
      <AttachmentGroup className="max-w-sm">{files}</AttachmentGroup>
    ) : (
      <div className="flex justify-center">{files}</div>
    )
  },
  code(values) {
    const { state, size, orientation, group } = values
    const { image, icon, description, action } = values
    const files = namesOf(values).map((name) =>
      jsxElement(
        "Attachment",
        [
          ...(state === "done" ? [] : [jsxProp("state", state)]),
          ...(size === "default" ? [] : [jsxProp("size", size)]),
          ...(orientation === "horizontal"
            ? []
            : [jsxProp("orientation", orientation)]),
        ],
        [
          ...(image
            ? [
                jsxElement(
                  "AttachmentMedia",
                  [jsxProp("variant", "image")],
                  [`<img src="${SRC}" alt="" />`]
                ),
              ]
            : icon
              ? [jsxElement("AttachmentMedia", [], ["<StarIcon />"])]
              : []),
          jsxElement(
            "AttachmentContent",
            [],
            [
              jsxElement("AttachmentTitle", [], [jsxText(name)]),
              ...(description
                ? [
                    jsxElement(
                      "AttachmentDescription",
                      [],
                      [DESCRIPTIONS[state]]
                    ),
                  ]
                : []),
            ]
          ),
          ...(action
            ? [
                jsxElement(
                  "AttachmentActions",
                  [],
                  [
                    jsxElement(
                      "AttachmentAction",
                      [jsxProp("aria-label", `Remove ${name}`)],
                      ["<XIcon />"]
                    ),
                  ]
                ),
              ]
            : []),
        ]
      )
    )
    return group ? jsxElement("AttachmentGroup", [], files) : files[0]
  },
})
