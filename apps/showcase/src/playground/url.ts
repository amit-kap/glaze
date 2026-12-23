// A playground's settings in the address: `#/button?variant=outline&size=lg`.
// Only what differs from the defaults is written, and anything the controls do
// not allow falls back to its default.

import type { Control, Value } from "./types"

type Controls = Record<string, Control>

export const TEXT_LIMIT = 200

/** The page an address names and, after a slash, the part of it. */
export const routeOf = (hash: string) =>
  hash.replace(/^#\/?/, "").split("?")[0].split("/")

export const defaultsOf = (controls: Controls): Record<string, Value> =>
  Object.fromEntries(
    Object.entries(controls).map(([name, control]) => [name, control.default])
  )

function parse(control: Control, text: string): Value | undefined {
  switch (control.type) {
    case "enum":
      return control.options.includes(text) ? text : undefined
    case "boolean":
      return text === "true" ? true : text === "false" ? false : undefined
    case "number": {
      const number = Number(text)
      return Number.isInteger(number) &&
        number >= control.min &&
        number <= control.max
        ? number
        : undefined
    }
    case "text":
      return text.length <= TEXT_LIMIT ? text : undefined
  }
}

export function readValues(controls: Controls, hash: string) {
  const query = hash.split("?").slice(1).join("?")
  const params = new URLSearchParams(query)
  const values = defaultsOf(controls)
  for (const [name, control] of Object.entries(controls)) {
    const text = params.get(name)
    const value = text === null ? undefined : parse(control, text)
    if (value !== undefined) values[name] = value
  }
  return values
}

export function hashOf(
  id: string,
  controls: Controls,
  values: Record<string, Value>
) {
  const params = new URLSearchParams()
  for (const [name, control] of Object.entries(controls))
    if (values[name] !== control.default) params.set(name, String(values[name]))
  const query = params.toString()
  return `#/${id}${query && `?${query}`}`
}
