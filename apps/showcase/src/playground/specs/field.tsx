import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@amit-kap/glaze/components/field"
import { Input } from "@amit-kap/glaze/components/input"
import { cn } from "@amit-kap/glaze/lib/utils"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground } from "../types"

const controls = {
  orientation: {
    type: "enum",
    label: "Orientation",
    options: ["vertical", "horizontal", "responsive"],
    names: { vertical: "Column", horizontal: "Row", responsive: "Auto" },
    default: "vertical",
  },
  label: { type: "text", label: "Label", default: "Username" },
  description: {
    type: "text",
    label: "Description",
    default: "This is your public name.",
  },
  error: { type: "text", label: "Error", default: "Choose another name." },
  invalid: { type: "boolean", label: "Invalid", default: false },
  disabled: { type: "boolean", label: "Disabled", default: false },
} as const

export default definePlayground({
  controls,
  render(values) {
    const { orientation, label, description, error } = values
    const { invalid, disabled } = values
    const field = (
      <Field
        orientation={orientation}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
      >
        <FieldContent>
          <FieldLabel htmlFor="example">{label}</FieldLabel>
          {description && <FieldDescription>{description}</FieldDescription>}
          {invalid && <FieldError>{error}</FieldError>}
        </FieldContent>
        <Input
          id="example"
          aria-label={label ? undefined : "Example"}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          className={cn(orientation !== "vertical" && "max-w-40")}
        />
      </Field>
    )
    return (
      <div className="w-full max-w-120">
        {/* "Auto" follows the width of the group around it. */}
        {orientation === "responsive" ? (
          <FieldGroup>{field}</FieldGroup>
        ) : (
          field
        )}
      </div>
    )
  },
  code(values) {
    const { orientation, label, description, error } = values
    const { invalid, disabled } = values
    const field = jsxElement(
      "Field",
      [
        ...(orientation === "vertical"
          ? []
          : [jsxProp("orientation", orientation)]),
        ...(invalid ? ["data-invalid"] : []),
        ...(disabled ? ["data-disabled"] : []),
      ],
      [
        jsxElement(
          "FieldContent",
          [],
          [
            jsxElement(
              "FieldLabel",
              [jsxProp("htmlFor", "example")],
              label ? [jsxText(label)] : []
            ),
            ...(description
              ? [jsxElement("FieldDescription", [], [jsxText(description)])]
              : []),
            ...(invalid
              ? [jsxElement("FieldError", [], error ? [jsxText(error)] : [])]
              : []),
          ]
        ),
        jsxElement(
          "Input",
          [
            jsxProp("id", "example"),
            ...(label ? [] : [jsxProp("aria-label", "Example")]),
            ...(invalid ? ["aria-invalid"] : []),
            ...(disabled ? ["disabled"] : []),
            ...(orientation === "vertical"
              ? []
              : [jsxProp("className", "max-w-40")]),
          ],
          []
        ),
      ]
    )
    return orientation === "responsive"
      ? jsxElement("FieldGroup", [], [field])
      : field
  },
})
