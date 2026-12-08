"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "../lib/utils.js";
const states = {
    active: "bg-primary",
    busy: "bg-primary motion-safe:animate-breathe",
    // Paused and waiting are not active: they never pulse and are not solid, so
    // they read without the hue. Paused is half filled, waiting is hollow.
    paused: "bg-linear-to-r from-primary from-50% to-transparent to-50% inset-ring-1 inset-ring-primary rtl:bg-linear-to-l",
    waiting: "inset-ring-1 inset-ring-primary",
    off: "bg-muted-foreground/50",
    error: "bg-destructive",
};
/**
 * A small state indicator to put beside a line of text: running, working,
 * paused, waiting, off or failed. Decorative unless given a `label`.
 */
function StatusDot({ className, state, label, ...props }) {
    return (_jsx("span", { "data-slot": "status-dot", "data-state": state, role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, className: cn("inline-block size-2 shrink-0 rounded-pill", states[state], className), ...props }));
}
export { StatusDot };
