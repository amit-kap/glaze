import * as React from "react";
import type { Density } from "./theme.js";
/** The density of the nearest `Density` above; none means the page's own. */
export declare const DensityContext: React.Context<Density | undefined>;
/** What a popup is, for the surface ladder. */
type PopupKind = 
/** Popover, select, combobox, menus, navigation menu panel. */
"popup"
/** Dialog, alert dialog, drawer: sits over an overlay, so it restarts at 1. */
 | "dialog"
/** Keeps its own inverted colours: density only, no level. */
 | "tooltip";
type PopupScope = {
    /** Spread on the popup's outermost styled element, before its own props. */
    props: {
        "data-density"?: Density;
        "data-surface"?: 1 | 2 | 3;
    };
    /** Wrap what the popup renders (its portal), so popups opened from inside
        it know their parent's level. */
    wrap: (node: React.ReactNode) => React.ReactNode;
};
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
declare function usePopupScope(kind?: PopupKind): PopupScope;
/** Both things a popup takes from context: where it mounts and its scope props. */
declare function usePopupMount(kind?: PopupKind): {
    container: HTMLElement | undefined;
    scope: PopupScope;
};
export { usePopupMount, usePopupScope };
