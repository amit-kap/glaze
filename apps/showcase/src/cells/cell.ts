import type * as React from "react"

/** One component's cell on the grid page. */
export type Cell = {
  demo: React.ComponentType
  /** Columns the cell spans. Default 1. */
  cols?: 2 | 3
  /** Rows the cell spans. Default 1. */
  rows?: 2
}

/** Cells by the component's id. */
export type Cells = Record<string, Cell>

/** For a demo's links, which have nowhere to go. */
export const stay = (event: React.MouseEvent) => event.preventDefault()
