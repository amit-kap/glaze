// The small demos of the grid page: every component of the grid, and how many
// columns and rows it takes. Their order is in variants/sections.ts. Only the
// showcase uses these, so unlike the tiles they may use components that are not
// released yet.
//
// Every demo is pre-rendered, and all of them are on one page: read no clock,
// window or random value while rendering, set no fixed element id, and keep
// links and forms from navigating. Toasts need a `Toaster` on the page.

import type { ComponentId } from "../variants/sections"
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

export const CELLS: Record<ComponentId, Cell> = {
  ...actionCells,
  ...inputCells,
  ...navigationCells,
  ...overlayCells,
  ...feedbackCells,
  ...dataCells,
  ...conversationCells,
  ...layoutCells,
  ...editorCells,
}
