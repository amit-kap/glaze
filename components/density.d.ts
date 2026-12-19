import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import type { Density as DensityName } from "../lib/theme.js";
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
declare function Density({ value, render, ...props }: useRender.ComponentProps<"div"> & {
    value: DensityName;
}): React.JSX.Element;
export { Density };
