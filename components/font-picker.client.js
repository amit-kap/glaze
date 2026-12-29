"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, } from "./combobox.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "./select.js";
import { FONT_WEIGHTS } from "./font-picker.shared.js";
import { fieldHoverOverAction, fieldInherited, fieldState, } from "../lib/control-styles.js";
import { HoverActionRoom, HoverActionTrigger, hasHoverAction, } from "../lib/hover-action.js";
import { cn } from "../lib/utils.js";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, } from "react";
/*
 * Font pickers: a searchable font family list and a font weight list, for a text panel.
 * The family picker draws every option in its own typeface and filters as you type. Both
 * show a placeholder when the value is null (a mixed selection). Props in, events out:
 * the caller supplies the families and owns the value.
 */
const WEIGHT_LABELS = new Map(FONT_WEIGHTS.map((weight) => [weight.value, weight.label]));
function weightLabel(weight) {
    return WEIGHT_LABELS.get(weight) ?? String(weight);
}
const TRIGGER_CLASS = cn("flex h-control-xs w-full min-w-0 cursor-default items-center justify-between gap-1.5 rounded-control border border-input bg-(--input-fill) ps-2 pe-1.5 text-caption transition-colors outline-none select-none", fieldState);
/** The family's own typeface, with the interface font behind it. */
function previewFont(family) {
    return `"${family.replace(/["\\]/g, "")}", var(--font-sans)`;
}
function FontFamilyPicker({ families, groups, value, onValueChange, onOpenChange, placeholder = "Mixed", disabled, inherited = false, hoverAction, "aria-label": ariaLabel = "Font family", "aria-describedby": ariaDescribedby, className, }) {
    const offered = useMemo(() => {
        const list = groups
            ? groups.map(({ label, families }) => ({ label, items: families }))
            : [{ label: null, items: families }];
        // A current value outside the list is offered too, so it can be shown and marked.
        return value === null || list.some(({ items }) => items.includes(value))
            ? list
            : [{ label: null, items: [value] }, ...list];
    }, [families, groups, value]);
    // Families that arrive while the list is open would move the highlight to another row.
    const [opened, setOpened] = useState(null);
    const reveal = useRef(null);
    return (_jsxs(Combobox, { items: opened ?? offered, virtualized: true, value: value, 
        // The search starts empty. Otherwise it starts as the first value, which
        // filters the closed list and loses a value set from outside.
        defaultInputValue: "", onValueChange: (next) => {
            if (next !== null)
                onValueChange(next);
        }, onOpenChange: (open) => {
            setOpened(open ? offered : null);
            onOpenChange?.(open);
        }, onItemHighlighted: (_, { reason, index }) => {
            if (reason === "keyboard" && index >= 0)
                reveal.current?.(index);
        }, disabled: disabled, loopFocus: false, autoHighlight: true, children: [_jsx(HoverActionTrigger, { action: hoverAction, slot: "font-family-picker", xs: true, 
                // The wrapper starts from the trigger's own width, then the caller's.
                className: hasHoverAction(hoverAction)
                    ? cn("w-full min-w-0", className)
                    : className, hoverClassName: fieldHoverOverAction, children: _jsxs(ComboboxTrigger, { "data-slot": "font-family-picker", "aria-label": ariaLabel, "aria-describedby": ariaDescribedby, disabled: disabled, "data-inherited": inherited ? "" : undefined, className: cn(TRIGGER_CLASS, inherited && fieldInherited), children: [_jsx("span", { className: cn("min-w-0 flex-1 truncate text-start", value === null && "text-muted-foreground"), children: value ?? placeholder }), _jsx(HoverActionRoom, {})] }) }), _jsxs(ComboboxContent, { children: [_jsx(ComboboxInput, { showTrigger: false, placeholder: "Search fonts", "aria-label": "Search fonts" }), _jsx(ComboboxEmpty, { children: "No fonts found" }), _jsx(FontFamilyList, { value: value, reveal: reveal })] })] }));
}
/**
 * The open list. Only the rows in view are drawn, so thousands of families,
 * each in its own typeface, open at once. It opens with the current family in
 * the middle.
 */
function FontFamilyList({ value, reveal, }) {
    const filtered = ComboboxPrimitive.useFilteredItems();
    const { rows, rowOf } = useMemo(() => {
        const rows = [];
        const rowOf = [];
        for (const { label, items } of filtered) {
            if (label !== null)
                rows.push({ label });
            items.forEach((family, position) => {
                rowOf.push(rows.length);
                rows.push({
                    family,
                    index: rowOf.length - 1,
                    afterLabel: label !== null && position === 0,
                });
            });
        }
        return { rows, rowOf };
    }, [filtered]);
    const list = useRef(null);
    // Every row is one small control tall. The height is read once, from the
    // sizer before it has its full length, so the list knows its whole length.
    const sizer = useRef(null);
    const [{ rowHeight, padding }, setMeasure] = useState({
        rowHeight: 0,
        padding: 0,
    });
    useLayoutEffect(() => {
        if (!list.current || !sizer.current)
            return;
        setMeasure({
            rowHeight: sizer.current.offsetHeight,
            padding: Number.parseFloat(getComputedStyle(list.current).paddingTop),
        });
    }, []);
    const virtualizer = useVirtualizer({
        count: rows.length,
        enabled: rowHeight > 0,
        estimateSize: () => rowHeight,
        getScrollElement: () => list.current,
        // The rows start after the list's own padding, which stays free at both ends.
        scrollMargin: padding,
        scrollPaddingStart: padding,
        scrollPaddingEnd: padding,
        overscan: 8,
    });
    const opening = useRef(true);
    useLayoutEffect(() => {
        if (rowHeight === 0)
            return;
        const current = rows.findIndex((row) => "family" in row && row.family === value);
        if (opening.current && current !== -1) {
            virtualizer.scrollToIndex(current, { align: "center" });
        }
        else {
            // A new search starts at the top.
            virtualizer.scrollToOffset(0);
        }
        opening.current = false;
        // Only when the list opens and when a search changes the rows.
    }, [rowHeight, rows, virtualizer]);
    useImperativeHandle(reveal, () => (index) => {
        const at = rowOf[index];
        if (at === undefined)
            return;
        const row = rows[at];
        // Going up to the first family of a group brings its title into view too.
        const top = "family" in row && row.afterLabel ? at - 1 : at;
        const start = virtualizer.scrollOffset ?? 0;
        virtualizer.scrollToIndex(padding + top * rowHeight < start ? top : at);
    }, [padding, rowHeight, rowOf, rows, virtualizer]);
    return (_jsx(ComboboxList, { ref: list, children: _jsx("div", { ref: sizer, role: "presentation", className: "relative h-control-xs w-full", style: rowHeight > 0 ? { height: virtualizer.getTotalSize() } : undefined, children: virtualizer.getVirtualItems().map(({ index: at, start, size }) => {
                const row = rows[at];
                // `top`, not a transform: the highlight measures where the row is laid out.
                const style = { height: size, top: start - padding };
                return "family" in row ? (_jsx(ComboboxItem, { value: row.family, index: row.index, "aria-setsize": rowOf.length, "aria-posinset": row.index + 1, className: "absolute inset-x-0 py-0", style: { ...style, fontFamily: previewFont(row.family) }, children: _jsx("span", { className: "truncate", children: row.family }) }, row.family)) : (_jsx("div", { role: "presentation", "data-slot": "font-family-group-label", className: "absolute inset-x-0 flex items-center px-2 text-caption text-muted-foreground", style: style, children: row.label }, `label:${row.label}`));
            }) }) }));
}
const ALL_WEIGHTS = FONT_WEIGHTS.map((weight) => weight.value);
function FontWeightPicker({ value, onValueChange, weights = ALL_WEIGHTS, placeholder = "Mixed", disabled, inherited = false, hoverAction, "aria-label": ariaLabel = "Font weight", "aria-describedby": ariaDescribedby, className, }) {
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
        }, disabled: disabled, children: [_jsx(SelectTrigger, { "data-slot": "font-weight-picker", size: "xs", inherited: inherited, hoverAction: hoverAction, "aria-label": ariaLabel, "aria-describedby": ariaDescribedby, className: cn("w-full min-w-0", className), children: _jsx(SelectValue, { placeholder: placeholder }) }), _jsx(SelectContent, { alignItemWithTrigger: false, children: items.map((weight) => (_jsx(SelectItem, { value: weight.value, children: weight.label }, weight.value))) })] }));
}
export { FontFamilyPicker, FontWeightPicker };
