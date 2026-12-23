"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { numberFieldVariants } from "./number-field.shared.js";
import { cn } from "../lib/utils.js";
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import * as React from "react";
const DEFAULT_FORMAT = {
    useGrouping: false,
    maximumFractionDigits: 2,
};
function NumberField({ className, size, value, onValueChange, onValueCommitted, label, unit, placeholder, min, max, step = 1, largeStep = 10, smallStep = 0.1, format = DEFAULT_FORMAT, disabled = false, "aria-invalid": ariaInvalid, "aria-label": ariaLabel, ...props }) {
    // The primitive keeps the text being typed to itself. Starting it afresh is how the
    // shown value is put back after Escape, or after the field was emptied.
    const [revision, setRevision] = React.useState(0);
    const restore = () => setRevision((current) => current + 1);
    const input = React.useRef(null);
    const scrubbing = React.useRef(false);
    return (_jsx(NumberFieldPrimitive.Root, { ...props, "data-slot": "number-field", className: cn("min-w-0", className), value: value, min: min, max: max, step: step, largeStep: largeStep, smallStep: smallStep, format: format, 
        // CSS writes decimals with a point, whatever the system language.
        locale: "en-US", disabled: disabled, onValueChange: (next, details) => {
            const { reason } = details;
            // Typing is not a value yet: it is one when it is entered, which arrives as a blur.
            if (reason === "input-change" ||
                reason === "input-clear" ||
                reason === "input-paste") {
                return;
            }
            if (next === null)
                return;
            scrubbing.current = reason === "scrub";
            onValueChange(next, {
                reason: reason === "input-blur"
                    ? "type"
                    : reason === "scrub" || reason === "wheel"
                        ? "scrub"
                        : "step",
            });
        }, onValueCommitted: (next) => {
            // An emptied field keeps its value: show it again.
            if (next === null && value !== null)
                restore();
            // A scrub leaves the field as it found it: not focused, so the next click selects the number.
            if (scrubbing.current)
                input.current?.blur();
            scrubbing.current = false;
            onValueCommitted?.(next);
        }, children: _jsxs(NumberFieldPrimitive.Group, { "data-slot": "number-field-group", "data-size": size ?? "default", className: numberFieldVariants({ size }), children: [label !== undefined && label !== null ? (_jsx(NumberFieldPrimitive.ScrubArea, { "data-slot": "number-field-label", direction: "horizontal", 
                    // Every pixel counts: the default waits for two, which halves a slow drag.
                    pixelSensitivity: 1, className: "flex h-full shrink-0 cursor-ew-resize items-center ps-1.5 text-caption text-muted-foreground select-none group-has-[input:disabled]/number-field:pointer-events-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-(--icon-size)", children: label })) : null, _jsx(NumberFieldPrimitive.Input, { ref: input, "data-slot": "number-field-input", "aria-label": ariaLabel, "aria-invalid": ariaInvalid, placeholder: placeholder, className: "h-full min-w-0 flex-1 bg-transparent px-1.5 text-body tabular-nums outline-none group-data-[size=xs]/number-field:text-caption placeholder:text-muted-foreground", onFocus: (event) => event.currentTarget.select(), onKeyDown: (event) => {
                        if (event.key === "Enter") {
                            event.currentTarget.blur();
                        }
                        else if (event.key === "Escape") {
                            // Leave without entering what was typed.
                            event.preventDefault();
                            restore();
                        }
                    } }), unit !== undefined && unit !== null ? (_jsx("span", { "data-slot": "number-field-unit", className: "shrink-0 pe-1.5 text-caption text-muted-foreground select-none", children: unit })) : null] }) }, revision));
}
export { NumberField };
