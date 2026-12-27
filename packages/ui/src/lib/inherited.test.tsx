// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { ColorField } from "../components/color-field"
import { FontFamilyPicker, FontWeightPicker } from "../components/font-picker"
import { NumberField } from "../components/number-field"
import { Select, SelectTrigger, SelectValue } from "../components/select"

type Props = { inherited?: boolean; className?: string }

const nothing = () => {}

const fields = {
  "number-field": (props: Props) => (
    <NumberField
      {...props}
      aria-label="Width"
      value={1}
      onValueChange={nothing}
    />
  ),
  "color-field": (props: Props) => (
    <ColorField
      {...props}
      aria-label="Fill"
      value="#000000"
      onValueChange={nothing}
    />
  ),
  "font-family-picker": (props: Props) => (
    <FontFamilyPicker
      {...props}
      families={["Arial"]}
      value="Arial"
      onValueChange={nothing}
    />
  ),
  "font-weight-picker": (props: Props) => (
    <FontWeightPicker {...props} value={400} onValueChange={nothing} />
  ),
  "select-trigger": (props: Props) => (
    <Select>
      <SelectTrigger {...props}>
        <SelectValue />
      </SelectTrigger>
    </Select>
  ),
}

/** The opening tag of the element that carries the field's slot. */
const root = (markup: string, slot: string) =>
  markup.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))![0]

const classes = (tag: string) => tag.match(/ class="([^"]*)"/)![1].split(" ")

describe.each(Object.entries(fields))("inherited: %s", (slot, field) => {
  const tag = (props: Props) => root(renderToStaticMarkup(field(props)), slot)

  it("marks and mutes the root only when set", () => {
    expect(tag({})).not.toContain("data-inherited")
    expect(classes(tag({}))).not.toContain("text-muted-foreground")
    expect(tag({ inherited: true })).toContain('data-inherited=""')
    expect(classes(tag({ inherited: true }))).toContain("text-muted-foreground")
  })

  it("lets a caller's text colour win", () => {
    const own = classes(tag({ inherited: true, className: "text-destructive" }))
    expect(own).toContain("text-destructive")
    expect(own).not.toContain("text-muted-foreground")
  })
})

it("the opacity number takes a ColorField's colour, a caller's own too", () => {
  const markup = renderToStaticMarkup(
    fields["color-field"]({ inherited: true, className: "text-destructive" })
  )
  const opacity = classes(
    markup.match(/<div[^>]*data-inherited=""[^>]*class="[^"]*w-16[^"]*"/)![0]
  )
  expect(opacity).toContain("text-inherit")
  expect(opacity).not.toContain("text-muted-foreground")
})
