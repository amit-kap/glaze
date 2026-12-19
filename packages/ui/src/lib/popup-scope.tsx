"use client"

import * as React from "react"
import type { Density } from "@amit-kap/glaze/lib/theme"
import { usePortalContainer } from "@amit-kap/glaze/components/portal-container"

/** The density of the nearest `Density` above; none means the page's own. */
export const DensityContext = React.createContext<Density | undefined>(
  undefined
)

/**
 * The surface level of the nearest dialog or popup above: 0 is the page, 1 a
 * card, dialog or drawer, 2 a popup and 3 a popup opened from a popup.
 */
const SurfaceContext = React.createContext(0)

/** What a popup is, for the surface ladder. */
type PopupKind =
  /** Popover, select, combobox, menus, navigation menu panel. */
  | "popup"
  /** Dialog, alert dialog, drawer: sits over an overlay, so it restarts at 1. */
  | "dialog"
  /** Keeps its own inverted colours: density only, no level. */
  | "tooltip"

type PopupScope = {
  /** Spread on the popup's outermost styled element, before its own props. */
  props: { "data-density"?: Density; "data-surface"?: 1 | 2 | 3 }
  /** Wrap what the popup renders (its portal), so popups opened from inside
      it know their parent's level. */
  wrap: (node: React.ReactNode) => React.ReactNode
}

/**
 * Everything a popup takes from React context, in one place: the density of
 * the nearest `Density` above the trigger, and its surface level. A popup
 * renders on the body, outside whatever opened it, so a CSS attribute cannot
 * reach it, but context crosses portals.
 *
 * The level follows a fixed ladder: a popup is level 2 wherever it opens from
 * and level 3 when opened from a popup (deeper ones stay at 3), and a dialog
 * or drawer is always level 1, also inside a popup. tokens.css turns the level
 * into the colour of `--popover`.
 *
 * Without a `Density` above, no density attribute is set and the popup
 * inherits from where it mounts, as it always did.
 */
function usePopupScope(kind: PopupKind = "popup"): PopupScope {
  const density = React.useContext(DensityContext)
  const parent = React.useContext(SurfaceContext)
  const level =
    kind === "dialog"
      ? 1
      : kind === "popup"
        ? (Math.min(3, Math.max(2, parent + 1)) as 2 | 3)
        : undefined
  return {
    props: {
      ...(density && { "data-density": density }),
      ...(level && { "data-surface": level }),
    },
    wrap: (node) =>
      level ? (
        <SurfaceContext.Provider value={level}>{node}</SurfaceContext.Provider>
      ) : (
        node
      ),
  }
}

/** Both things a popup takes from context: where it mounts and its scope props. */
function usePopupMount(kind: PopupKind = "popup") {
  const container = usePortalContainer()
  const scope = usePopupScope(kind)
  return { container, scope }
}

export { usePopupMount, usePopupScope }
