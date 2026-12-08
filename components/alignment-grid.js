"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "../lib/utils.js";
import * as React from "react";
const AXIS = ["start", "center", "end"];
const Y_LABEL = {
    start: "Top",
    center: "Middle",
    end: "Bottom",
};
const X_LABEL = {
    start: "left",
    center: "centre",
    end: "right",
};
const ITEMS_CLASS = {
    start: "items-start",
    center: "items-center",
    end: "items-end",
};
/** Bar lengths, shortest to longest, so the glyph reads as aligned content. */
const BAR_LENGTHS_ROW = ["h-1.5", "h-2.5", "h-2"];
const BAR_LENGTHS_COLUMN = ["w-1.5", "w-2.5", "w-2"];
function Glyph({ direction, x, y, }) {
    const isRow = direction === "row";
    return (_jsx("span", { "aria-hidden": "true", "data-slot": "alignment-grid-glyph", className: cn("flex size-4 gap-0.5", isRow ? "flex-row" : "flex-col", isRow ? ITEMS_CLASS[y] : ITEMS_CLASS[x], "justify-center"), children: (isRow ? BAR_LENGTHS_ROW : BAR_LENGTHS_COLUMN).map((length) => (_jsx("span", { className: cn("shrink-0 rounded-pill bg-primary", isRow ? "w-0.5" : "h-0.5", length) }, length))) }));
}
function AlignmentGrid({ className, value, onValueChange, direction = "row", disabled = false, fill = false, onKeyDown, ...props }) {
    const cellRefs = React.useRef([]);
    // One tab stop: the chosen cell, or the first when nothing is chosen.
    const focusX = value?.x ?? "start";
    const focusY = value?.y ?? "start";
    function handleKeyDown(event) {
        onKeyDown?.(event);
        if (event.defaultPrevented || disabled)
            return;
        const dx = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
        const dy = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
        if (dx === 0 && dy === 0)
            return;
        event.preventDefault();
        const col = Math.min(2, Math.max(0, AXIS.indexOf(focusX) + dx));
        const row = Math.min(2, Math.max(0, AXIS.indexOf(focusY) + dy));
        const next = {
            x: AXIS[col],
            y: AXIS[row],
        };
        cellRefs.current[row * 3 + col]?.focus();
        if (next.x !== value?.x || next.y !== value?.y)
            onValueChange(next);
    }
    return (_jsx("div", { role: "radiogroup", "aria-disabled": disabled || undefined, ...props, "data-slot": "alignment-grid", "data-fill": fill ? "true" : undefined, onKeyDown: handleKeyDown, className: cn("grid-cols-3 grid-rows-3 rounded-control bg-muted", fill ? "grid w-full" : "inline-grid w-fit", className), children: AXIS.flatMap((y, row) => AXIS.map((x, col) => {
            const selected = value?.x === x && value?.y === y;
            const label = `${Y_LABEL[y]} ${X_LABEL[x]}`;
            return (_jsx("button", { ref: (node) => {
                    cellRefs.current[row * 3 + col] = node;
                }, type: "button", role: "radio", "aria-checked": selected, "aria-label": label, tabIndex: x === focusX && y === focusY ? 0 : -1, disabled: disabled, "data-slot": "alignment-grid-cell", "data-x": x, "data-y": y, "data-selected": selected ? "true" : undefined, onClick: () => onValueChange({ x, y }), className: cn("group/cell flex h-6 cursor-default items-center justify-center rounded-item-sm outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-disabled", fill ? "w-full" : "w-6"), children: selected ? (_jsx(Glyph, { direction: direction, x: x, y: y })) : (_jsx("span", { "aria-hidden": "true", className: "size-1 rounded-pill bg-muted-foreground/50 group-hover/cell:bg-muted-foreground" })) }, `${x}-${y}`));
        })) }));
}
export { AlignmentGrid };
