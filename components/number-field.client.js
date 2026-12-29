"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { numberFieldVariants } from "./number-field.shared.js";
import { fieldInherited } from "../lib/control-styles.js";
import { HoverActionSlot, hasHoverAction, } from "../lib/hover-action.js";
import { cn } from "../lib/utils.js";
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import * as React from "react";
const DEFAULT_FORMAT = {
    useGrouping: false,
    maximumFractionDigits: 2,
};
// Drops the noise of binary arithmetic: 320 + 0.1 is 320.1.
const exact = (number) => Number(number.toPrecision(15));
function decimals(number) {
    const [digits = "", exponent = "0"] = String(number).split("e");
    return Math.max(0, (digits.split(".")[1]?.length ?? 0) - Number(exponent));
}
/** How far it is from one number to another, to no more decimals than either has. */
const distance = (from, to) => Number((to - from).toFixed(Math.min(100, Math.max(decimals(from), decimals(to)))));
function NumberField({ className, size, value, onValueChange, onValueCommitted, stepFrom, measured = false, label, unit, hoverAction, placeholder, min, max, step = 1, largeStep = 10, smallStep = 0.1, format = DEFAULT_FORMAT, disabled = false, inherited = false, "aria-describedby": ariaDescribedby, "aria-invalid": ariaInvalid, "aria-label": ariaLabel, ...props }) {
    // The primitive keeps the text being typed to itself. Starting it afresh is how the
    // shown value is put back after Escape.
    const [revision, setRevision] = React.useState(0);
    const restore = () => setRevision((current) => current + 1);
    // An emptied field needs only another render for the primitive to show the value
    // again. Starting afresh would replace the action as it takes focus or a click.
    const [, redraw] = React.useReducer((count) => count + 1, 0);
    const hasAction = hasHoverAction(hoverAction);
    const input = React.useRef(null);
    // The new input takes the focus of the one it replaces, before anything is painted.
    const refocusing = React.useRef(false);
    React.useLayoutEffect(() => {
        if (!refocusing.current)
            return;
        input.current?.focus({ preventScroll: true });
        refocusing.current = false;
    }, [revision]);
    const scrubbing = React.useRef(false);
    // What the last step of an empty field came to. The primitive commits its own number.
    const counted = React.useRef(null);
    // Whether a number was typed or pasted in this visit, and whether it is reported yet.
    const edited = React.useRef(false);
    const reported = React.useRef(false);
    // The number `by` away, rounded and held to the limits as the primitive does a step.
    const moved = (from, by) => {
        let next = exact(from + by);
        const digits = format.maximumFractionDigits;
        if (digits !== undefined) {
            next = Number(next.toFixed(digits + (format.style === "percent" ? 2 : 0)));
        }
        if (min !== undefined)
            next = Math.max(min, next);
        return max === undefined ? next : Math.min(max, next);
    };
    return (_jsx(NumberFieldPrimitive.Root, { ...props, "data-slot": "number-field", "data-inherited": inherited ? "" : undefined, 
        // The label and unit have colours of their own, so only the number follows.
        className: cn("min-w-0", inherited && fieldInherited, className), value: value, min: min, max: max, step: step, largeStep: largeStep, smallStep: smallStep, format: format, 
        // CSS writes decimals with a point, whatever the system language.
        locale: "en-US", disabled: disabled, onValueChange: (next, details) => {
            const { reason } = details;
            // Typing is not a value yet: it is one when it is entered, which arrives as a blur.
            if (reason === "input-change" ||
                reason === "input-clear" ||
                reason === "input-paste") {
                if (reason !== "input-clear")
                    edited.current = true;
                return;
            }
            if (next === null)
                return;
            scrubbing.current = reason === "scrub";
            counted.current = null;
            if (reason === "input-blur") {
                // The primitive also rounds an untouched number on leaving: that sets nothing.
                if (!edited.current) {
                    details.cancel();
                    return;
                }
                reported.current = true;
                onValueChange(next, { reason: "type" });
                return;
            }
            // A step or scrub replaces the typed text.
            edited.current = false;
            const change = {
                reason: reason === "scrub" || reason === "wheel" ? "scrub" : "step",
            };
            let result = next;
            if (reason === "keyboard" || reason === "scrub") {
                const event = details.event;
                const toLimit = event.key === "Home" || event.key === "End";
                if (value !== null) {
                    change.delta = distance(value, next);
                }
                else if (toLimit) {
                    if (stepFrom !== undefined)
                        change.delta = distance(stepFrom, next);
                }
                else if (details.direction === undefined) {
                    // With no number to step from, the primitive only offers 0: take the step here.
                    const amount = event.altKey
                        ? smallStep
                        : event.shiftKey
                            ? largeStep
                            : step;
                    const sign = reason === "scrub"
                        ? event.movementX
                        : event.key === "ArrowUp"
                            ? 1
                            : -1;
                    const by = exact(sign * amount);
                    result = moved(stepFrom ?? 0, by);
                    // At a limit already: nothing changes, as with a number.
                    if (result === stepFrom) {
                        details.cancel();
                        return;
                    }
                    change.delta =
                        stepFrom === undefined ? by : distance(stepFrom, result);
                    counted.current = result;
                }
            }
            onValueChange(result, change);
        }, onValueCommitted: (next, { reason }) => {
            // An emptied field keeps its value: show it again.
            if (next === null && value !== null)
                redraw();
            // A scrub leaves the field as it found it: not focused, so the next click selects the number.
            if (scrubbing.current)
                input.current?.blur();
            scrubbing.current = false;
            if (measured) {
                if (reason === "input-clear")
                    return;
                if (reason === "input-blur") {
                    if (!edited.current)
                        return;
                    // The primitive says nothing of a number that equals the value.
                    if (!reported.current && next !== null) {
                        const held = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, next));
                        onValueChange(held, { reason: "type" });
                        next = held;
                    }
                }
            }
            edited.current = false;
            reported.current = false;
            const committed = next === null ? next : (counted.current ?? next);
            counted.current = null;
            onValueCommitted?.(committed);
        }, children: _jsxs(NumberFieldPrimitive.Group, { "data-slot": "number-field-group", "data-size": size ?? "default", 
            // Joined, not merged: `cn` would drop a class from the field as it is without one.
            className: hasAction
                ? `${numberFieldVariants({ size })} group/hover-action`
                : numberFieldVariants({ size }), children: [label !== undefined && label !== null ? (_jsx(NumberFieldPrimitive.ScrubArea, { "data-slot": "number-field-label", direction: "horizontal", 
                    // Every pixel counts: the default waits for two, which halves a slow drag.
                    pixelSensitivity: 1, className: "flex h-full shrink-0 cursor-ew-resize items-center ps-1.5 text-caption text-muted-foreground select-none group-has-[input:disabled]/number-field:pointer-events-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-(--icon-size)", children: label })) : null, _jsx(NumberFieldPrimitive.Input, { ref: input, "data-slot": "number-field-input", "aria-label": ariaLabel, "aria-describedby": ariaDescribedby, "aria-invalid": ariaInvalid, placeholder: placeholder, 
                    // A number reads left to right in any language, also while it is typed, so
                    // only a shown placeholder keeps the page's direction. CSS knows when it is
                    // shown; the primitive keeps the typed text to itself.
                    // A number that fits stays on the side the field around it starts from.
                    className: "h-full min-w-0 flex-1 bg-transparent px-1.5 [text-align:-webkit-match-parent] text-body tabular-nums outline-none not-placeholder-shown:[direction:ltr] group-data-[size=xs]/number-field:text-caption placeholder:text-muted-foreground supports-[text-align:match-parent]:[text-align:match-parent]", onFocus: (event) => {
                        // To the caller the focus never left.
                        if (refocusing.current)
                            event.stopPropagation();
                        edited.current = false;
                        reported.current = false;
                        event.currentTarget.select();
                        // Focus by script, as a focus trap does, scrolls to the caret at the end.
                        event.currentTarget.scrollLeft = 0;
                    }, onKeyDown: (event) => {
                        // These replace the typed text, also at a limit, where nothing is reported.
                        if (event.key === "ArrowUp" ||
                            event.key === "ArrowDown" ||
                            (event.key === "Home" && min !== undefined) ||
                            (event.key === "End" && max !== undefined)) {
                            edited.current = false;
                        }
                        if (event.key === "Enter") {
                            event.currentTarget.blur();
                        }
                        else if (event.key === "Escape") {
                            // Leave without entering what was typed.
                            event.preventDefault();
                            edited.current = false;
                            refocusing.current = true;
                            restore();
                        }
                    } }), hasAction ? (_jsx(HoverActionSlot, { "data-slot": "number-field-action", xs: size === "xs", 
                    // Last in the frame, it keeps off the edge.
                    className: "group-has-[input:disabled]/hover-action:invisible group-data-[size=default]/number-field:last:me-1 group-data-[size=lg]/number-field:last:me-2 group-data-[size=xs]/number-field:last:me-px", children: hoverAction })) : null, unit !== undefined && unit !== null ? (_jsx("span", { "data-slot": "number-field-unit", className: "shrink-0 pe-1.5 text-caption text-muted-foreground select-none", children: unit })) : null] }) }, revision));
}
export { NumberField };
