// The small demos of the grid page: every component in the showcase, in the
// order and size the grid draws them (docs/showcase.md). Only the showcase
// uses these, so unlike the tiles they may use components that are not
// released yet.
//
// Every demo is pre-rendered, and all of them are on one page: read no clock,
// window or random value while rendering, set no fixed element id, and keep
// links and forms from navigating. Toasts need a `Toaster` on the page.

import { actionCells } from "./actions"
import type { Cell } from "./cell"
import { conversationCells } from "./conversation"
import { dataCells } from "./data"
import { editorCells } from "./editor"
import { feedbackCells } from "./feedback"
import { inputCells } from "./inputs"
import { layoutCells } from "./layout"
import { navigationCells } from "./navigation"
import { overlayCells } from "./overlays"

export type { Cell }

/** The sections of the grid page, with the same titles as `SECTIONS`. */
export const CELL_SECTIONS: { title: string; cells: Cell[] }[] = [
  { title: "Actions", cells: actionCells },
  { title: "Inputs", cells: inputCells },
  { title: "Navigation", cells: navigationCells },
  { title: "Overlays", cells: overlayCells },
  { title: "Feedback", cells: feedbackCells },
  { title: "Data display", cells: dataCells },
  { title: "Conversation", cells: conversationCells },
  { title: "Layout", cells: layoutCells },
  { title: "Editor panels", cells: editorCells },
]
