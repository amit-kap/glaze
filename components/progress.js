"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cn } from "../lib/utils.js";
function Progress({ className, children, value, tone = "primary", threshold, ...props }) {
    const { min = 0, max = 100 } = props;
    const at = threshold === undefined
        ? undefined
        : Math.min(100, Math.max(0, ((threshold - min) / (max - min)) * 100));
    return (_jsxs(ProgressPrimitive.Root, { value: value, "data-slot": "progress", "data-tone": tone, className: cn("group/progress flex flex-wrap gap-3", className), ...props, children: [children, _jsxs("div", { className: "relative w-full", children: [_jsx(ProgressTrack, { children: _jsx(ProgressIndicator, {}) }), at !== undefined ? (_jsx("span", { "aria-hidden": true, "data-slot": "progress-threshold", className: "absolute -inset-y-0.5 w-px bg-foreground/60", style: { insetInlineStart: `${at}%` } })) : null] })] }));
}
function ProgressTrack({ className, ...props }) {
    return (_jsx(ProgressPrimitive.Track, { className: cn("relative flex h-1 w-full items-center overflow-x-hidden rounded-pill bg-muted", className), "data-slot": "progress-track", ...props }));
}
function ProgressIndicator({ className, ...props }) {
    return (_jsx(ProgressPrimitive.Indicator, { "data-slot": "progress-indicator", className: cn("h-full bg-primary transition-[width] group-data-[tone=neutral]/progress:bg-foreground/70", className), ...props }));
}
function ProgressLabel({ className, ...props }) {
    return (_jsx(ProgressPrimitive.Label, { className: cn("text-body font-medium", className), "data-slot": "progress-label", ...props }));
}
function ProgressValue({ className, ...props }) {
    return (_jsx(ProgressPrimitive.Value, { className: cn("ms-auto text-body text-muted-foreground tabular-nums", className), "data-slot": "progress-value", ...props }));
}
export { Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue, };
