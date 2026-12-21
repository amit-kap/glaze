import * as React from "react"

import { ColorField } from "@amit-kap/glaze/components/color-field"
import { NumberField } from "@amit-kap/glaze/components/number-field"
import { PropertyRow } from "@amit-kap/glaze/components/property-row"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  count: { type: "number", label: "Rows", default: 2, min: 2, max: 4 },
  visibility: { type: "boolean", label: "Show and hide", default: true },
  remove: { type: "boolean", label: "Remove", default: true },
  secondary: { type: "boolean", label: "Second line", default: false },
} as const

type Shadow = {
  id: number
  y: number
  blur: number
  color: string
  hidden: boolean
}

// The rows are the preview's own: hiding and removing change only them.
function Preview({
  count,
  visibility,
  remove,
  secondary,
}: Values<typeof controls>) {
  const [rows, setRows] = React.useState<Shadow[]>(() =>
    Array.from({ length: count }, (_, index) => ({
      id: index,
      y: 4 * (index + 1),
      blur: 8 * (index + 1),
      color: "rgba(0, 0, 0, 0.2)",
      hidden: false,
    }))
  )
  const change = (id: number, next: Partial<Shadow>) =>
    setRows((all) =>
      all.map((row) => (row.id === id ? { ...row, ...next } : row))
    )
  return (
    <div className="flex w-64 flex-col gap-3 rounded-container border bg-sidebar p-3">
      {rows.length === 0 && (
        <p className="text-caption text-muted-foreground">No shadows.</p>
      )}
      {rows.map(({ id, y, blur, color, hidden }) => (
        <PropertyRow
          key={id}
          name="shadow"
          hidden={hidden}
          onHiddenChange={
            visibility ? (next) => change(id, { hidden: next }) : undefined
          }
          onRemove={
            remove
              ? () => setRows((all) => all.filter((row) => row.id !== id))
              : undefined
          }
          secondary={
            secondary ? (
              <ColorField
                aria-label="Shadow color"
                value={color}
                format="rgb"
                onValueChange={(next) => change(id, { color: next })}
              />
            ) : undefined
          }
        >
          <NumberField
            size="xs"
            aria-label="Shadow Y"
            label="Y"
            value={y}
            onValueChange={(next) => change(id, { y: next })}
          />
          <NumberField
            size="xs"
            aria-label="Shadow blur"
            label="B"
            min={0}
            value={blur}
            onValueChange={(next) => change(id, { blur: next })}
          />
        </PropertyRow>
      ))}
    </div>
  )
}

export default definePlayground({
  controls,
  render(values) {
    return <Preview key={values.count} {...values} />
  },
  code({ visibility, remove, secondary }) {
    const field = (label: string, name: string, key: string, extra: string[]) =>
      jsxElement(
        "NumberField",
        [
          jsxProp("size", "xs"),
          jsxProp("aria-label", label),
          jsxProp("label", name),
          ...extra,
          `value={shadow.${key}}`,
          `onValueChange={(${key}) => change(shadow.id, { ${key} })}`,
        ],
        []
      )
    const row = jsxElement(
      "PropertyRow",
      [
        "key={shadow.id}",
        jsxProp("name", "shadow"),
        ...(visibility
          ? [
              "hidden={shadow.hidden}",
              "onHiddenChange={(hidden) => change(shadow.id, { hidden })}",
            ]
          : []),
        ...(remove ? ["onRemove={() => remove(shadow.id)}"] : []),
        ...(secondary
          ? [
              `secondary={\n    <ColorField\n      aria-label="Shadow color"\n      value={shadow.color}\n      format="rgb"\n      onValueChange={(color) => change(shadow.id, { color })}\n    />\n  }`,
            ]
          : []),
      ],
      [
        field("Shadow Y", "Y", "y", []),
        field("Shadow blur", "B", "blur", ["min={0}"]),
      ]
    )
    return `{shadows.map((shadow) => (\n  ${row.replaceAll("\n", "\n  ")}\n))}`
  },
})
