// What a playground page is made of: the controls of its panel, the live
// preview and the code for it. One spec per page, in specs/<page id>.tsx.

import type * as React from "react"

export type Value = string | number | boolean

export type Control = {
  /** Left out of the panel while it would do nothing. */
  when?: (values: Record<string, Value>) => boolean
} & (
  | {
      type: "enum"
      label: string
      options: readonly string[]
      default: string
      /** What an option is called, where its value does not say it. */
      names?: Readonly<Record<string, string>>
    }
  | { type: "boolean"; label: string; default: boolean }
  | { type: "text"; label: string; default: string; multiline?: boolean }
  | {
      type: "number"
      label: string
      default: number
      min: number
      max: number
    }
)

type ValueOf<C extends Control> = C extends { type: "enum" }
  ? C["options"][number]
  : C extends { type: "boolean" }
    ? boolean
    : C extends { type: "number" }
      ? number
      : string

export type Values<C extends Record<string, Control>> = {
  [K in keyof C]: ValueOf<C[K]>
}

export type Spec<C extends Record<string, Control> = Record<string, Control>> =
  {
    controls: C
    render(values: Values<C>): React.ReactNode
    code(values: Values<C>): string
  }

/** Types a spec's `render` and `code` from its controls. */
export const definePlayground = <const C extends Record<string, Control>>(
  spec: Spec<C>
) => spec
