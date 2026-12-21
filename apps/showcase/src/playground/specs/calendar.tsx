import * as React from "react"
import type { DateRange } from "react-day-picker"

import { Calendar } from "@amit-kap/glaze/components/calendar"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  mode: {
    type: "enum",
    label: "Mode",
    options: ["single", "multiple", "range"],
    default: "single",
  },
  captionLayout: {
    type: "enum",
    label: "Caption",
    options: ["label", "dropdown", "dropdown-months", "dropdown-years"],
    names: {
      label: "Text",
      dropdown: "Both",
      "dropdown-months": "Month",
      "dropdown-years": "Year",
    },
    default: "label",
  },
  buttonVariant: {
    type: "enum",
    label: "Arrows",
    options: ["ghost", "outline"],
    default: "ghost",
  },
  weekStartsOn: {
    type: "enum",
    label: "Week starts",
    options: ["0", "1"],
    names: { "0": "Sunday", "1": "Monday" },
    default: "0",
  },
  months: { type: "number", label: "Months", default: 1, min: 1, max: 3 },
  outsideDays: { type: "boolean", label: "Outside days", default: true },
  weekNumber: { type: "boolean", label: "Week numbers", default: false },
  weekends: { type: "boolean", label: "Disable weekends", default: false },
} as const

function Preview(values: Values<typeof controls>) {
  const { mode, captionLayout, buttonVariant, weekStartsOn } = values
  const { months, outsideDays, weekNumber, weekends } = values
  const [date, setDate] = React.useState<Date>()
  const [dates, setDates] = React.useState<Date[]>()
  const [range, setRange] = React.useState<DateRange>()
  const shared = {
    captionLayout,
    buttonVariant,
    weekStartsOn: weekStartsOn === "1" ? (1 as const) : (0 as const),
    numberOfMonths: months,
    showOutsideDays: outsideDays,
    showWeekNumber: weekNumber,
    disabled: weekends ? { dayOfWeek: [0, 6] } : undefined,
    className: "rounded-control border",
  }
  if (mode === "multiple")
    return (
      <Calendar
        {...shared}
        mode="multiple"
        selected={dates}
        onSelect={setDates}
      />
    )
  if (mode === "range")
    return (
      <Calendar {...shared} mode="range" selected={range} onSelect={setRange} />
    )
  return (
    <Calendar {...shared} mode="single" selected={date} onSelect={setDate} />
  )
}

const STATE = {
  single: "date",
  multiple: "dates",
  range: "range",
} as const

export default definePlayground({
  controls,
  render(values) {
    return <Preview {...values} />
  },
  code(values) {
    const { mode, captionLayout, buttonVariant, weekStartsOn } = values
    const { months, outsideDays, weekNumber, weekends } = values
    const state = STATE[mode]
    const setter = `set${state[0].toUpperCase()}${state.slice(1)}`
    return jsxElement(
      "Calendar",
      [
        jsxProp("mode", mode),
        `selected={${state}}`,
        `onSelect={${setter}}`,
        ...(captionLayout === "label"
          ? []
          : [jsxProp("captionLayout", captionLayout)]),
        ...(buttonVariant === "ghost"
          ? []
          : [jsxProp("buttonVariant", buttonVariant)]),
        ...(weekStartsOn === "0" ? [] : ["weekStartsOn={1}"]),
        ...(months === 1 ? [] : [`numberOfMonths={${months}}`]),
        ...(outsideDays ? [] : ["showOutsideDays={false}"]),
        ...(weekNumber ? ["showWeekNumber"] : []),
        ...(weekends ? ["disabled={{ dayOfWeek: [0, 6] }}"] : []),
        jsxProp("className", "rounded-control border"),
      ],
      []
    )
  },
})
