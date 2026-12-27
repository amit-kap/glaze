// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { ColorField } from "../components/color-field"
import { FontFamilyPicker, FontWeightPicker } from "../components/font-picker"
import { NumberField } from "../components/number-field"
import { Select, SelectTrigger, SelectValue } from "../components/select"
import { splitLayout } from "./hover-action"

type Props = { hoverAction?: React.ReactNode; className?: string }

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

// Base UI numbers its ids in the order they are drawn.
const render = (node: React.ReactElement) =>
  renderToStaticMarkup(node).replace(/ id="[^"]*"/g, "")

describe.each(Object.entries(fields))("hoverAction: %s", (slot, field) => {
  it("draws the slot only for an action", () => {
    const plain = render(field({}))
    expect(plain).not.toContain("hover-action")
    expect(plain).not.toContain(`${slot}-action`)
    for (const hoverAction of [false, null, ""])
      expect(render(field({ hoverAction }))).toBe(plain)
    const given = render(field({ hoverAction: <button>x</button> }))
    expect(given).toContain(`data-slot="${slot}-action"`)
  })
})

it("splits layout classes from the look", () => {
  expect(
    splitLayout(
      "w-full w-32 flex-1 min-w-0 ms-auto -mt-1 sm:w-1/2 max-md:hidden !w-4 col-span-2 self-end order-2 absolute top-0 @md:w-8 rtl:ms-2"
    ).look
  ).toBe("")
  const look =
    "flex flex-col text-start px-2 h-10 row-fit border-0 rounded-full hover:border-ring min-h-8 [&_svg]:w-3 *:w-full data-[size=xs]:w-8 hover:order-2 overflow-hidden"
  // A width set on a part of the trigger is not the trigger's own.
  expect(splitLayout(look)).toEqual({
    layout: "",
    look,
  })
})
