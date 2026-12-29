"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ColorPicker } from "./color-picker.js";
import { ColorSwatch } from "./color-swatch.js";
import { Popover, PopoverContent, PopoverTrigger, } from "./popover.js";
import { formatColor, parseColor, } from "../lib/color.js";
import { fieldInherited, fieldSize, fieldSurface, fieldWithinState, } from "../lib/control-styles.js";
import { HoverActionSlot, hasHoverAction, } from "../lib/hover-action.js";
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
function ColorField({ className, value, onValueChange, onValueCommitted, format = "hex", placeholder, endAdornment, hoverAction, hideOpacity = false, disabled = false, inherited = false, "aria-describedby": describedBy, "aria-invalid": ariaInvalid, "aria-label": ariaLabel, ...props }) {
    const color = value === null ? null : parseColor(value);
    // The colour as the field and its picker draw it.
    const drawn = color && hideOpacity ? { ...color, a: 1 } : color;
    const shown = color ? hexDigits(color) : (value ?? "");
    // The text being typed, until it is entered. Null means the field shows the value.
    const [draft, setDraft] = React.useState(null);
    const endId = React.useId();
    const hasAction = hasHoverAction(hoverAction);
    // `false` too, so `inherited && "Default"` leaves no empty slot.
    const hasEnd = endAdornment != null &&
        typeof endAdornment !== "boolean" &&
        endAdornment !== "";
    const emit = (next, reason) => onValueChange(format === "hex"
        ? formatColor(next, "hex").toUpperCase()
        : formatColor(next, format), next, { reason });
    const enter = (text) => {
        setDraft(null);
        const next = readHex(text, drawn?.a ?? 1);
        // The same code is still a change where it takes a translucent value's alpha away.
        if (!next || (hexDigits(next) === shown && next.a === (color?.a ?? 1)))
            return;
        emit(next, "type");
        onValueCommitted?.();
    };
    return (_jsxs("div", { ...props, "data-slot": "color-field", "data-inherited": inherited ? "" : undefined, className: cn("flex min-w-0 items-center gap-1", hasAction && "group/hover-action", inherited && fieldInherited, className), children: [_jsxs("div", { "data-slot": "color-field-group", className: cn(fieldSurface, fieldSize.xs, "flex min-w-0 flex-1 items-center", fieldWithinState), children: [_jsxs(Popover, { onOpenChange: (open) => {
                            if (!open)
                                onValueCommitted?.();
                        }, children: [_jsx(PopoverTrigger, { "data-slot": "color-field-swatch", "aria-label": `${ariaLabel}: open the colour picker`, disabled: disabled, className: "ms-1 flex shrink-0 cursor-default items-center rounded-item-sm outline-none focus-visible:ring-1 focus-visible:ring-ring", children: _jsx(ColorSwatch, { value: drawn && hideOpacity
                                        ? formatColor(drawn, "rgb")
                                        : (value ?? "transparent"), size: "xs", className: "rounded-item-sm" }) }), _jsx(PopoverContent, { align: "start", side: "left", className: "w-69 max-w-[calc(100vw-(--spacing(4)))] p-2", children: _jsx(ColorPicker
                                // As the picker writes it, or it would take its own change for
                                // an outside one and lose the hue on a grey.
                                , { 
                                    // As the picker writes it, or it would take its own change for
                                    // an outside one and lose the hue on a grey.
                                    value: drawn ? formatColor(drawn, format) : "#000000", defaultFormat: format, hideOpacity: hideOpacity, onValueChange: (_text, next) => emit(next, "pick") }) })] }), _jsx("input", { "data-slot": "color-field-input", "aria-label": ariaLabel, spellCheck: false, disabled: disabled, "aria-invalid": ariaInvalid, "aria-describedby": [hasEnd && endId, describedBy].filter(Boolean).join(" ") ||
                            undefined, placeholder: placeholder, value: draft ?? shown, 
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
                        } }), hasAction ? (_jsx(HoverActionSlot, { "data-slot": "color-field-action", xs: true, 
                        // The opacity field is disabled without a colour; the action follows the code.
                        className: "group-has-[[data-slot=color-field-input]:disabled]/hover-action:invisible last:me-px", children: hoverAction })) : null, hasEnd ? (_jsx("span", { id: endId, "data-slot": "color-field-end", 
                        // At most half the box, so a long word never hides the value.
                        className: "max-w-1/2 shrink-0 truncate pe-1.5 text-caption text-muted-foreground select-none [&_svg:not([class*='size-'])]:size-(--icon-size)", children: endAdornment })) : null] }), hideOpacity ? null : (_jsx(NumberField, { size: "xs", "data-slot": "color-field-opacity", "aria-label": `${ariaLabel}: opacity`, 
                // The number takes this field's colour, a caller's own included.
                className: "w-16 shrink-0 text-inherit", inherited: inherited, unit: "%", min: 0, max: 100, "aria-describedby": describedBy, "aria-invalid": ariaInvalid, disabled: disabled || color === null, value: color ? Math.round(color.a * 100) : null, onValueChange: (percent, { reason }) => {
                    if (color)
                        emit({ ...color, a: percent / 100 }, reason);
                }, onValueCommitted: () => onValueCommitted?.() }))] }));
}
export { ColorField };
