"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ColorPicker } from "./color-picker.js";
import { ColorSwatch } from "./color-swatch.js";
import { Popover, PopoverContent, PopoverTrigger, } from "./popover.js";
import { formatColor, parseColor, } from "../lib/color.js";
import { fieldSize, fieldSurface, fieldWithinState, } from "../lib/control-styles.js";
import { cn } from "../lib/utils.js";
import * as React from "react";
import { NumberField } from "./number-field.js";
function hexDigits(color) {
    return formatColor({ ...color, a: 1 }, "hex")
        .replace("#", "")
        .toUpperCase();
}
/** Reads what was typed as a hex code: 3 or 6 digits, with or without `#`. */
function readHex(text, alpha) {
    const digits = text.trim().replace(/^#/, "");
    if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(digits))
        return null;
    const color = parseColor(`#${digits}`);
    return color ? { ...color, a: alpha } : null;
}
function ColorField({ className, value, onValueChange, onValueCommitted, format = "hex", placeholder, endAdornment, hideOpacity = false, disabled = false, "aria-invalid": ariaInvalid, "aria-label": ariaLabel, ...props }) {
    const color = value === null ? null : parseColor(value);
    const shown = color ? hexDigits(color) : (value ?? "");
    // The text being typed, until it is entered. Null means the field shows the value.
    const [draft, setDraft] = React.useState(null);
    const endId = React.useId();
    // `false` too, so `inherited && "Default"` leaves no empty slot.
    const hasEnd = endAdornment != null &&
        typeof endAdornment !== "boolean" &&
        endAdornment !== "";
    const emit = (next, reason) => onValueChange(format === "hex"
        ? formatColor(next, "hex").toUpperCase()
        : formatColor(next, format), next, { reason });
    const enter = (text) => {
        setDraft(null);
        const next = readHex(text, color?.a ?? 1);
        if (!next || hexDigits(next) === shown)
            return;
        emit(next, "type");
        onValueCommitted?.();
    };
    return (_jsxs("div", { ...props, "data-slot": "color-field", className: cn("flex min-w-0 items-center gap-1", className), children: [_jsxs("div", { "data-slot": "color-field-group", className: cn(fieldSurface, fieldSize.xs, "flex min-w-0 flex-1 items-center", fieldWithinState), children: [_jsxs(Popover, { onOpenChange: (open) => {
                            if (!open)
                                onValueCommitted?.();
                        }, children: [_jsx(PopoverTrigger, { "data-slot": "color-field-swatch", "aria-label": `${ariaLabel}: open the colour picker`, disabled: disabled, className: "ms-1 flex shrink-0 cursor-default items-center rounded-item-sm outline-none focus-visible:ring-1 focus-visible:ring-ring", children: _jsx(ColorSwatch, { value: value ?? "transparent", size: "xs", className: "rounded-item-sm" }) }), _jsx(PopoverContent, { align: "start", side: "left", className: "w-auto p-2", children: _jsx(ColorPicker
                                // As the picker writes it, or it would take its own change for
                                // an outside one and lose the hue on a grey.
                                , { 
                                    // As the picker writes it, or it would take its own change for
                                    // an outside one and lose the hue on a grey.
                                    value: color ? formatColor(color, format) : "#000000", defaultFormat: format, onValueChange: (_text, next) => emit(next, "pick") }) })] }), _jsx("input", { "data-slot": "color-field-input", "aria-label": ariaLabel, spellCheck: false, disabled: disabled, "aria-invalid": ariaInvalid, "aria-describedby": hasEnd ? endId : undefined, placeholder: placeholder, value: draft ?? shown, 
                        // A colour reads left to right in any language, so a long one shows its start.
                        // Empty, the placeholder keeps the page's direction.
                        dir: (draft ?? shown) ? "ltr" : undefined, 
                        // A value that fits stays on the side the field around it starts from.
                        className: "h-full min-w-0 flex-1 bg-transparent px-1.5 [text-align:-webkit-match-parent] text-caption tabular-nums outline-none placeholder:text-muted-foreground supports-[text-align:match-parent]:[text-align:match-parent]", onFocus: (event) => {
                            event.currentTarget.select();
                            // Focus by script, as a focus trap does, scrolls to the caret at the end.
                            event.currentTarget.scrollLeft = 0;
                        }, onChange: (event) => setDraft(event.currentTarget.value), onBlur: (event) => {
                            if (draft !== null)
                                enter(event.currentTarget.value);
                        }, onKeyDown: (event) => {
                            if (event.key === "Enter") {
                                event.currentTarget.blur();
                            }
                            else if (event.key === "Escape") {
                                // Leave without entering what was typed.
                                event.preventDefault();
                                setDraft(null);
                            }
                        } }), hasEnd ? (_jsx("span", { id: endId, "data-slot": "color-field-end", 
                        // At most half the box, so a long word never hides the value.
                        className: "max-w-1/2 shrink-0 truncate pe-1.5 text-caption text-muted-foreground select-none [&_svg:not([class*='size-'])]:size-(--icon-size)", children: endAdornment })) : null] }), hideOpacity ? null : (_jsx(NumberField, { size: "xs", "data-slot": "color-field-opacity", "aria-label": `${ariaLabel}: opacity`, className: "w-16 shrink-0", unit: "%", min: 0, max: 100, "aria-invalid": ariaInvalid, disabled: disabled || color === null, value: color ? Math.round(color.a * 100) : null, onValueChange: (percent, { reason }) => {
                    if (color)
                        emit({ ...color, a: percent / 100 }, reason);
                }, onValueCommitted: () => onValueCommitted?.() }))] }));
}
export { ColorField };
