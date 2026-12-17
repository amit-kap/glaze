"use client";
import * as React from "react";
import { usePortalContainer } from "../components/portal-container.js";
/** A CSS time (`150ms`, `0.15s`) in milliseconds; 0 when it is not one. */
function toMilliseconds(time) {
    const value = Number.parseFloat(time);
    if (Number.isNaN(value))
        return 0;
    return /\ds\s*$/.test(time) ? value * 1000 : value;
}
/**
 * True once `active` has held for `--delay-loading`. Render a loading mark
 * only while it is true, and a quick action never adds one to the page: there
 * is nothing to see, to announce or to click.
 */
export function useLoadingDelay(active = true) {
    const container = usePortalContainer();
    const [passed, setPassed] = React.useState(false);
    React.useEffect(() => {
        if (!active)
            return;
        const themed = container instanceof HTMLElement ? container : document.documentElement;
        const delay = toMilliseconds(getComputedStyle(themed).getPropertyValue("--delay-loading"));
        const timer = setTimeout(() => setPassed(true), delay);
        return () => {
            clearTimeout(timer);
            setPassed(false);
        };
    }, [active, container]);
    return active && passed;
}
