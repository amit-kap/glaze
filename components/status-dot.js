"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "../lib/utils.js";
const states = {
    active: "bg-primary",
    busy: "bg-primary motion-safe:animate-pulse",
    off: "bg-muted-foreground/50",
    error: "bg-destructive",
};
/**
 * A small state indicator to put beside a line of text: running, working,
 * off or failed. Decorative unless given a `label`.
 */
function StatusDot({ className, state, label, ...props }) {
    return (_jsx("span", { "data-slot": "status-dot", "data-state": state, role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, className: cn("inline-block size-2 shrink-0 rounded-pill", states[state], className), ...props }));
}
export { StatusDot };
