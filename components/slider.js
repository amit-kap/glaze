"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { cn } from "../lib/utils.js";
// The inset variant is a slider whose track is a capsule wrapping the thumb:
// the thumb sits inside with a small inset and the fill runs past the
// indicator to hug it. Same proportions as Switch (fixed track, inset thumb).
// The capsule is a `before` on the control, so the real track can stay
// transparent and inset with the thumb; the control is taller than the
// capsule to give a hit area. Horizontal only.
// The thumb is a number of --control-unit steps (4px, 3.5px compact), rounded
// to an even pixel count so it centres on whole pixels. Everything else is
// worked out from it: the capsule is one --space taller, the hit area six.
const insetSizes = {
    sm: {
        control: "[--inset-thumb:round(calc(var(--control-unit)*4),calc(var(--space)*0.5))] h-[calc(var(--inset-thumb)+var(--space)*6)] before:h-[calc(var(--inset-thumb)+var(--space))]",
        track: "h-(--inset-thumb)",
        thumb: "size-(--inset-thumb)",
        fillEnd: "after:-inset-e-[calc(var(--inset-thumb)/2+var(--space)/2)]",
        fillStart: "after:-inset-s-[calc(var(--inset-thumb)/2+var(--space)/2)]",
        // half the thumb, so dots line up with the thumb stops.
        dots: "px-[calc(var(--inset-thumb)/2)]",
    },
    default: {
        control: "[--inset-thumb:round(calc(var(--control-unit)*5),calc(var(--space)*0.5))] h-[calc(var(--inset-thumb)+var(--space)*6)] before:h-[calc(var(--inset-thumb)+var(--space))]",
        track: "h-(--inset-thumb)",
        thumb: "size-(--inset-thumb)",
        fillEnd: "after:-inset-e-[calc(var(--inset-thumb)/2+var(--space)/2)]",
        fillStart: "after:-inset-s-[calc(var(--inset-thumb)/2+var(--space)/2)]",
        // half the thumb, so dots line up with the thumb stops.
        dots: "px-[calc(var(--inset-thumb)/2)]",
    },
    lg: {
        control: "[--inset-thumb:round(calc(var(--control-unit)*6),calc(var(--space)*0.5))] h-[calc(var(--inset-thumb)+var(--space)*6)] before:h-[calc(var(--inset-thumb)+var(--space))]",
        track: "h-(--inset-thumb)",
        thumb: "size-(--inset-thumb)",
        fillEnd: "after:-inset-e-[calc(var(--inset-thumb)/2+var(--space)/2)]",
        fillStart: "after:-inset-s-[calc(var(--inset-thumb)/2+var(--space)/2)]",
        // half the thumb, so dots line up with the thumb stops.
        dots: "px-[calc(var(--inset-thumb)/2)]",
    },
};
// A single number is one thumb.
const toArray = (value) => value === undefined
    ? undefined
    : typeof value === "number"
        ? [value]
        : [...value];
function Slider(props) {
    return props.variant === "inset" ? (_jsx(InsetSlider, { ...props })) : (_jsx(DefaultSlider, { ...props }));
}
function DefaultSlider({ className, defaultValue, value, min = 0, max = 100, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, 
// Split off so `variant` never reaches the DOM; the rest are `never` here.
/* eslint-disable @typescript-eslint/no-unused-vars */
variant: _variant, size: _size, ticks: _ticks, showMinMax: _showMinMax, 
/* eslint-enable @typescript-eslint/no-unused-vars */
...props }) {
    // Only a range with no value draws two thumbs.
    const _values = toArray(value) ?? toArray(defaultValue) ?? [min, max];
    return (_jsx(SliderPrimitive.Root, { className: cn("data-horizontal:w-full data-vertical:h-full", className), "data-slot": "slider", defaultValue: defaultValue, value: value, min: min, max: max, thumbAlignment: "edge", "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, ...props, children: _jsxs(SliderPrimitive.Control, { className: "relative flex w-full cursor-pointer touch-none items-center select-none data-disabled:opacity-disabled data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col", children: [_jsx(SliderPrimitive.Track, { "data-slot": "slider-track", className: "relative grow overflow-clip rounded-pill bg-muted select-none data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1", children: _jsx(SliderPrimitive.Indicator, { "data-slot": "slider-range", className: "bg-primary select-none data-horizontal:h-full data-vertical:w-full" }) }), Array.from({ length: _values.length }, (_, index) => (_jsx(SliderPrimitive.Thumb, { "data-slot": "slider-thumb", "aria-label": ariaLabel && _values.length > 1
                        ? `${ariaLabel} ${index + 1}`
                        : ariaLabel, "aria-labelledby": ariaLabelledby, className: "relative block size-(--slider-thumb-size) shrink-0 rounded-pill border border-ring bg-(--slider-thumb-fill) ring-ring/25 transition-[color,box-shadow] select-none after:absolute after:-inset-2 hover:ring-3 focus-visible:ring-3 focus-visible:outline-hidden active:ring-3 disabled:pointer-events-none disabled:opacity-disabled" }, index)))] }) }));
}
function InsetSlider({ className, defaultValue, value, onValueChange, min = 0, max = 100, step = 1, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, size = "default", ticks = false, showMinMax = false, 
// Split off so they never reach the DOM.
/* eslint-disable @typescript-eslint/no-unused-vars */
variant: _variant, orientation: _orientation, 
/* eslint-enable @typescript-eslint/no-unused-vars */
...props }) {
    // Uncontrolled sliders keep their own copy of the value, so the dots can
    // follow the thumb.
    const [inner, setInner] = React.useState(() => toArray(defaultValue) ?? [min]);
    const _values = toArray(value) ?? inner;
    // The fill runs from the start to the thumb, or between the two thumbs.
    const reachedFrom = _values.length > 1 ? Math.min(..._values) : min;
    const reachedTo = Math.max(..._values);
    const s = insetSizes[size];
    const stops = ticks ? Math.floor((max - min) / step) + 1 : 0;
    return (_jsxs(SliderPrimitive.Root, { className: cn(showMinMax ? "flex w-full items-center gap-3" : "w-full", className), "data-slot": "slider", "data-variant": "inset", "data-size": size, defaultValue: defaultValue, value: value, onValueChange: (next, details) => {
            setInner(toArray(next) ?? []);
            onValueChange?.(next, details);
        }, min: min, max: max, step: step, thumbAlignment: "edge", "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, ...props, children: [showMinMax ? (_jsx(SliderPrimitive.Value, { "data-slot": "slider-value", className: "min-w-[3ch] text-end text-caption font-medium text-foreground tabular-nums" })) : null, _jsx(SliderPrimitive.Control, { className: cn("group/control relative flex min-w-0 flex-1 cursor-ew-resize touch-none items-center px-0.5 select-none", "before:absolute before:inset-x-0 before:top-1/2 before:-translate-y-1/2 before:rounded-pill before:bg-muted before:ring-1 before:ring-border before:transition-shadow before:ring-inset", "hover:before:ring-(--control-hover-border) has-focus-visible:before:ring-ring data-disabled:opacity-disabled", s.control), children: _jsxs(SliderPrimitive.Track, { "data-slot": "slider-track", className: cn("relative grow select-none", s.track), children: [_jsx(SliderPrimitive.Indicator, { "data-slot": "slider-range", className: cn("select-none", 
                            // the fill is a pseudo-element so it can run past the indicator
                            // to hug the thumb, inset included.
                            "after:absolute after:-inset-y-0.5 after:rounded-pill after:bg-primary", _values.length > 1 ? s.fillStart : "after:-inset-s-0.5", s.fillEnd) }), ticks ? (_jsx("div", { "aria-hidden": true, "data-slot": "slider-ticks", className: cn("pointer-events-none absolute inset-0 flex items-center justify-between", s.dots), children: Array.from({ length: stops }, (_, i) => {
                                const at = min + i * step;
                                const covered = at >= reachedFrom - 1e-9 && at <= reachedTo + 1e-9;
                                return (_jsx("i", { className: cn("size-0.75 rounded-pill bg-muted-foreground", covered && "invisible") }, i));
                            }) })) : null, Array.from({ length: _values.length }, (_, index) => (_jsx(SliderPrimitive.Thumb, { "data-slot": "slider-thumb", "aria-label": ariaLabel && _values.length > 1
                                ? `${ariaLabel} ${index + 1}`
                                : ariaLabel, "aria-labelledby": ariaLabelledby, className: cn("relative block shrink-0 rounded-pill bg-(--slider-thumb-fill) select-none after:absolute after:-inset-2 focus-visible:outline-hidden disabled:pointer-events-none", s.thumb) }, index)))] }) }), showMinMax ? (_jsx("span", { "aria-hidden": true, "data-slot": "slider-max", className: "min-w-[3ch] text-caption text-muted-foreground tabular-nums", children: max })) : null] }));
}
export { Slider };
