"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import * as React from "react";
import { usePortalContainer } from "../components/portal-container.js";
/** The density of the nearest `Density` above; none means the page's own. */
export const DensityContext = React.createContext(undefined);
/**
 * The surface level of the nearest dialog or popup above: 0 is the page, 1 a
 * card, dialog or drawer, 2 a popup and 3 a popup opened from a popup.
 */
const SurfaceContext = React.createContext(0);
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
function usePopupScope(kind = "popup") {
    const density = React.useContext(DensityContext);
    const parent = React.useContext(SurfaceContext);
    const level = kind === "dialog"
        ? 1
        : kind === "popup"
            ? Math.min(3, Math.max(2, parent + 1))
            : undefined;
    return {
        props: {
            ...(density && { "data-density": density }),
            ...(level && { "data-surface": level }),
        },
        wrap: (node) => level ? (_jsx(SurfaceContext.Provider, { value: level, children: node })) : (node),
    };
}
/** Both things a popup takes from context: where it mounts and its scope props. */
function usePopupMount(kind = "popup") {
    const container = usePortalContainer();
    const scope = usePopupScope(kind);
    return { container, scope };
}
export { usePopupMount, usePopupScope };
