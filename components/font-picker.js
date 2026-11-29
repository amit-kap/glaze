"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, } from "./combobox.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "./select.js";
import { cn } from "../lib/utils.js";
import { useMemo } from "react";
/*
 * Font pickers: a searchable font family list and a font weight list, for a text panel.
 * The family picker draws every option in its own typeface and filters as you type. Both
 * show a placeholder when the value is null (a mixed selection). Props in, events out:
 * the caller supplies the families and owns the value.
 */
const FONT_WEIGHTS = [
    { value: 100, label: "Thin" },
    { value: 200, label: "Extra Light" },
    { value: 300, label: "Light" },
    { value: 400, label: "Regular" },
    { value: 500, label: "Medium" },
    { value: 600, label: "Semi Bold" },
    { value: 700, label: "Bold" },
    { value: 800, label: "Extra Bold" },
    { value: 900, label: "Black" },
];
const WEIGHT_LABELS = new Map(FONT_WEIGHTS.map((weight) => [weight.value, weight.label]));
function weightLabel(weight) {
    return WEIGHT_LABELS.get(weight) ?? String(weight);
}
const TRIGGER_CLASS = "flex h-control-sm w-full min-w-0 cursor-default items-center justify-between gap-1.5 rounded-control border border-input bg-(--input-fill) ps-2 pe-1.5 text-body outline-none select-none focus-visible:border-ring disabled:opacity-disabled";
function FontFamilyPicker({ families, value, onValueChange, placeholder = "Mixed", disabled, "aria-label": ariaLabel = "Font family", className, }) {
    // A current value outside the list is offered too, so it can be shown and marked.
    const items = useMemo(() => value !== null && !families.includes(value)
        ? [value, ...families]
        : [...families], [families, value]);
    return (_jsxs(Combobox, { items: items, value: value, onValueChange: (next) => {
            if (next !== null)
                onValueChange(next);
        }, disabled: disabled, autoHighlight: true, children: [_jsx(ComboboxTrigger, { "data-slot": "font-family-picker", "aria-label": ariaLabel, disabled: disabled, className: cn(TRIGGER_CLASS, className), children: _jsx("span", { className: cn("min-w-0 flex-1 truncate text-start", value === null && "text-muted-foreground"), children: value ?? placeholder }) }), _jsxs(ComboboxContent, { children: [_jsx(ComboboxInput, { showTrigger: false, placeholder: "Search fonts", "aria-label": "Search fonts" }), _jsx(ComboboxEmpty, { children: "No fonts found" }), _jsx(ComboboxList, { children: (family) => (_jsx(ComboboxItem, { value: family, style: { fontFamily: family }, children: _jsx("span", { className: "truncate", children: family }) }, family)) })] })] }));
}
const ALL_WEIGHTS = FONT_WEIGHTS.map((weight) => weight.value);
function FontWeightPicker({ value, onValueChange, weights = ALL_WEIGHTS, placeholder = "Mixed", disabled, "aria-label": ariaLabel = "Font weight", className, }) {
    const items = useMemo(() => {
        const offered = value !== null && !weights.includes(value) ? [value, ...weights] : weights;
        return offered.map((weight) => ({
            value: weight,
            label: weightLabel(weight),
        }));
    }, [weights, value]);
    return (_jsxs(Select, { items: items, value: value, onValueChange: (next) => {
            if (next !== null)
                onValueChange(next);
        }, disabled: disabled, children: [_jsx(SelectTrigger, { "data-slot": "font-weight-picker", size: "sm", "aria-label": ariaLabel, className: cn("w-full min-w-0", className), children: _jsx(SelectValue, { placeholder: placeholder }) }), _jsx(SelectContent, { alignItemWithTrigger: false, children: items.map((weight) => (_jsx(SelectItem, { value: weight.value, children: weight.label }, weight.value))) })] }));
}
export { FONT_WEIGHTS, FontFamilyPicker, FontWeightPicker };
