"use client";
import * as React from "react";
import { observeDirection } from "../lib/observe-direction.js";
/**
 * Drives the highlight-scope layer: one ::after per list that moves to the
 * current row instead of each row switching its own background. The row is
 * measured with offset* (immune to the popup's open/close scale, and blind to
 * transforms: place rows and their wrappers with layout, not translate) and written
 * to --highlight-x/-y/-w/-h on the scope, which the layer reads through
 * translate, width and height. data-highlight marks that a row is lit; on a
 * fresh entry data-highlight-entering suppresses the travel for one style
 * pass, so the layer appears on its row rather than sliding in from where
 * it last was.
 *
 * Returns a callback ref for the scope element (it must be the positioned,
 * scrolling container of the rows). An existing ref is merged in.
 */
export function useHighlightLayer(forwardedRef, { follow = "highlighted", rows = "", selector = "[data-highlighted]", attribute = "data-highlighted", } = {}) {
    return React.useCallback((scope) => {
        setRef(forwardedRef, scope);
        if (!scope)
            return;
        let current = null;
        const park = () => {
            if (scope.hasAttribute("data-highlight"))
                return;
            scope.style.setProperty("--highlight-y", "0px");
            scope.style.setProperty("--highlight-h", "0px");
        };
        const faded = (event) => {
            if (event.pseudoElement === "::after" &&
                event.propertyName === "opacity")
                park();
        };
        scope.addEventListener("transitionend", faded);
        // snap: the row moved because the layout did (a filter, a resize), so
        // the layer stays on it instead of travelling after it.
        const place = (row, snap = false) => {
            current = row;
            if (!row) {
                // Keep the last position so the layer fades out where it was.
                scope.removeAttribute("data-highlight");
                // The layer still counts toward the list's scroll height, so once
                // it has faded, park it at the top (no fade: nothing to see).
                const fade = getComputedStyle(scope, "::after").transitionDuration;
                if (parseFloat(fade) === 0)
                    park();
                return;
            }
            const entering = snap || !scope.hasAttribute("data-highlight");
            if (entering)
                scope.setAttribute("data-highlight-entering", "");
            const { x, y } = offsetWithin(row, scope);
            // The spring overshoots, and past the last row that stretches the
            // scroll range for a moment (a scroll-list's fade then flashes over
            // the row). A move down with no room for the overshoot lands without.
            const travel = y -
                (parseFloat(getComputedStyle(scope, "::after").translate.split(" ")[1] ?? "") || 0);
            const room = contentEnd(scope) - y - row.offsetHeight;
            scope.toggleAttribute("data-highlight-landing", room < travel * OVERSHOOT);
            scope.style.setProperty("--highlight-x", `${x}px`);
            scope.style.setProperty("--highlight-y", `${y}px`);
            scope.style.setProperty("--highlight-w", `${row.offsetWidth}px`);
            scope.style.setProperty("--highlight-h", `${row.offsetHeight}px`);
            // The layer wears the row's own corners (a dialog's rows differ).
            scope.style.setProperty("--highlight-radius", getComputedStyle(row).borderRadius);
            scope.setAttribute("data-highlight", "");
            if (entering) {
                // Commit the new position with travel switched off, then restore
                // it; the restore changes nothing that could transition.
                void getComputedStyle(scope, "::after").translate;
                scope.removeAttribute("data-highlight-entering");
            }
        };
        // Rows reflow (a combobox filters, or the popup resizes) or swap sides
        // (`dir` changes): re-measure. The list's first child is observed too: a
        // scroller whose height is capped does not resize when its content does.
        const remeasure = () => {
            if (current?.isConnected)
                place(current, true);
        };
        const resize = new ResizeObserver(remeasure);
        resize.observe(scope);
        if (scope.firstElementChild)
            resize.observe(scope.firstElementChild);
        const unwatchDirection = observeDirection(scope, remeasure);
        if (follow === "highlighted") {
            const sync = () => place(scope.querySelector(selector));
            const mutations = new MutationObserver(sync);
            mutations.observe(scope, {
                subtree: true,
                childList: true,
                // hidden: a filtered list hides the groups it empties
                attributeFilter: [attribute, "hidden"],
            });
            sync();
            return () => {
                scope.removeEventListener("transitionend", faded);
                mutations.disconnect();
                resize.disconnect();
                unwatchDirection();
                setRef(forwardedRef, null);
            };
        }
        const over = (event) => {
            if (event.pointerType === "touch")
                return;
            const row = event.target.closest(rows);
            place(row && scope.contains(row) ? row : null);
        };
        const leave = () => place(null);
        scope.addEventListener("pointerover", over);
        scope.addEventListener("pointerleave", leave);
        return () => {
            scope.removeEventListener("pointerover", over);
            scope.removeEventListener("pointerleave", leave);
            scope.removeEventListener("transitionend", faded);
            resize.disconnect();
            unwatchDirection();
            setRef(forwardedRef, null);
        };
    }, [forwardedRef, follow, rows, selector, attribute]);
}
// More than a spring overshoots, as a share of the distance (Nova's: 5%).
const OVERSHOOT = 0.25;
/** Where the list's own content ends, without the layer. */
function contentEnd(scope) {
    return Math.max(0, ...Array.from(scope.children, (child) => child.offsetTop + child.offsetHeight || 0));
}
function offsetWithin(row, scope) {
    let x = 0;
    let y = 0;
    let node = row;
    while (node && node !== scope) {
        x += node.offsetLeft;
        y += node.offsetTop;
        const parent = node.offsetParent;
        if (parent !== scope && parent && !scope.contains(parent))
            break;
        // offset* count from inside the parent's border (a sidebar sub-menu's).
        if (parent && parent !== scope) {
            x += parent.clientLeft;
            y += parent.clientTop;
        }
        node = parent;
    }
    return { x, y };
}
function setRef(ref, value) {
    if (typeof ref === "function")
        ref(value);
    else if (ref)
        ref.current = value;
}
