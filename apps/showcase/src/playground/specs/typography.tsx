import { cn } from "@amit-kap/glaze/lib/utils"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Values } from "../types"

// The values are the class names, written out so Tailwind finds each one. The
// defaults are what text has with no class at all, so the code leaves them out.
const controls = {
  text: {
    type: "text",
    label: "Text",
    default: "The quick brown fox jumps over the lazy dog",
    multiline: true,
  },
  family: {
    type: "enum",
    label: "Family",
    options: ["font-sans", "font-heading", "font-mono"],
    names: {
      "font-sans": "Sans",
      "font-heading": "Heading",
      "font-mono": "Mono",
    },
    default: "font-sans",
  },
  size: {
    type: "enum",
    label: "Size",
    options: [
      "text-display",
      "text-heading",
      "text-title",
      "text-body",
      "text-caption",
      "text-micro",
    ],
    names: {
      "text-display": "Display",
      "text-heading": "Heading",
      "text-title": "Title",
      "text-body": "Body",
      "text-caption": "Caption",
      "text-micro": "Micro",
    },
    default: "text-body",
  },
  weight: {
    type: "enum",
    label: "Weight",
    options: ["font-normal", "font-medium", "font-strong"],
    names: {
      "font-normal": "Normal",
      "font-medium": "Medium",
      "font-strong": "Strong",
    },
    default: "font-normal",
  },
  color: {
    type: "enum",
    label: "Color",
    options: ["text-foreground", "text-muted-foreground"],
    names: {
      "text-foreground": "Main",
      "text-muted-foreground": "Muted",
    },
    default: "text-foreground",
  },
  align: {
    type: "enum",
    label: "Alignment",
    options: ["text-start", "text-center", "text-end"],
    names: {
      "text-start": "Start",
      "text-center": "Center",
      "text-end": "End",
    },
    default: "text-start",
  },
  width: {
    type: "enum",
    label: "Max width",
    options: ["max-w-full", "max-w-150", "max-w-90", "max-w-60"],
    names: {
      "max-w-full": "None",
      "max-w-150": "Wide",
      "max-w-90": "Medium",
      "max-w-60": "Narrow",
    },
    default: "max-w-full",
  },
} as const

const CLASSES = ["family", "size", "weight", "color", "align", "width"] as const

const classesOf = (values: Values<typeof controls>) =>
  CLASSES.map((name) => values[name])

export default definePlayground({
  controls,
  render(values) {
    return (
      <p
        className={cn(
          "w-full break-words whitespace-pre-wrap",
          classesOf(values)
        )}
      >
        {values.text}
      </p>
    )
  },
  code(values) {
    const classes: string[] = classesOf(values).filter(
      (value, index) => value !== controls[CLASSES[index]].default
    )
    if (values.text.includes("\n")) classes.push("whitespace-pre-wrap")
    return jsxElement(
      "p",
      classes.length ? [jsxProp("className", classes.join(" "))] : [],
      [jsxText(values.text)]
    )
  },
})
