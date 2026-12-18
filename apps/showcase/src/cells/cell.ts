import type * as React from "react"

/** One component's cell on the grid page. */
export type Cell = {
  /** The component's story id (apps/storybook/src/stories). */
  id: string
  demo: React.ComponentType
  /** Columns the cell spans. Default 1. */
  cols?: 2 | 3
  /** Rows the cell spans. Default 1. */
  rows?: 2
}

/** For a demo's links, which have nowhere to go. */
export const stay = (event: React.MouseEvent) => event.preventDefault()
