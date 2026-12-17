"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import type { Density as DensityName } from "@amit-kap/glaze/lib/theme"

const DensityContext = React.createContext<DensityName | undefined>(undefined)

/**
 * Makes an area compact or comfortable, popups included.
 *
 * Density is a CSS attribute, and a popup (select, menu, popover, dialog,
 * drawer…) renders on the document body, outside the area that opened it, so a
 * plain `<div data-density="compact">` is not seen by the popups it opens: they
 * fall back to the page's density. `Density` puts the same `data-density` on its
 * element and also passes the value down through React context, which crosses
 * portals, so every popup opened from inside it gets the same density, with no
 * props. Pass `render` to put the attribute on your own element.
 *
 * A plain `data-density` still works for content that stays in place. On
 * `<html>` or `<body>` it also reaches popups, because they mount inside.
 * `PortalContainer` keeps working; when both are present the nearest `Density`
 * wins. A `data-density` you set on a popup's content wins over both.
 */
function Density({
  value,
  render,
  ...props
}: useRender.ComponentProps<"div"> & { value: DensityName }) {
  return (
    <DensityContext.Provider value={value}>
      {useRender({
        defaultTagName: "div",
        props: mergeProps<"div">(
          { "data-density": value } as React.ComponentProps<"div">,
          props
        ),
        render,
        state: { slot: "density", value },
      })}
    </DensityContext.Provider>
  )
}

/**
 * The attributes a popup's outermost styled element spreads before its own
 * props: the density of the nearest `Density` above the trigger, or nothing
 * when there is none (the popup then inherits from where it mounts, as it
 * always did). One place for everything a popup takes from context, so a new
 * scope (such as a surface level) is added here and not in every popup.
 */
function usePopupScope(): { "data-density"?: DensityName } {
  const density = React.useContext(DensityContext)
  return density ? { "data-density": density } : {}
}

export { Density, usePopupScope }
