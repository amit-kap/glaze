"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { fieldSurface, fieldWithinState, textControl, } from "../lib/control-styles.js";
import { popupLayer, popupMotion, popupSurface, } from "../lib/popup-styles.js";
import { cn } from "../lib/utils.js";
import { useHighlightLayer } from "../hooks/use-highlight-layer.js";
import { Button } from "./button.js";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, } from "./input-group.js";
import { ChevronDownIcon, XIcon, CheckIcon } from "lucide-react";
import { usePopupMount } from "../lib/popup-scope.js";
/**
 * The Base UI combobox root. With the search inside the popup (a
 * `ComboboxTrigger`, then `ComboboxInput` in `ComboboxContent`), pass
 * `defaultInputValue=""`. Otherwise the search starts as the first value, and a
 * value set from outside is not highlighted on the first opening.
 */
const Combobox = ComboboxPrimitive.Root;
// The icon buttons inside the field follow its size: a step under the field at
// `xs` (so they sit inside its border), a default button at `lg`. At `xs` their
// text is caption, like the field's, so their icons are sized for it.
const fieldButtonSize = "group-data-[size=xs]/input-group:size-[calc(var(--control-xs)-var(--space))] group-data-[size=xs]/input-group:text-caption group-data-[size=lg]/input-group:size-control-md";
function ComboboxValue({ ...props }) {
    return _jsx(ComboboxPrimitive.Value, { "data-slot": "combobox-value", ...props });
}
function ComboboxTrigger({ className, children, ...props }) {
    return (_jsxs(ComboboxPrimitive.Trigger, { "data-slot": "combobox-trigger", className: cn("[&_svg:not([class*='size-'])]:size-(--icon-size)", className), ...props, children: [children, _jsx(ChevronDownIcon, { className: "pointer-events-none size-(--icon-size) text-muted-foreground" })] }));
}
function ComboboxClear({ className, ...props }) {
    return (_jsx(ComboboxPrimitive.Clear, { "data-slot": "combobox-clear", render: _jsx(InputGroupButton, { variant: "ghost", size: "icon-xs" }), className: cn(fieldButtonSize, className), ...props, children: _jsx(XIcon, { className: "pointer-events-none size-(--icon-size)" }) }));
}
function ComboboxInput({ className, children, disabled = false, showTrigger = true, showClear = false, size = "default", ...props }) {
    return (_jsxs(InputGroup, { size: size, className: cn("w-auto", className), children: [_jsx(ComboboxPrimitive.Input, { render: _jsx(InputGroupInput, { disabled: disabled }), ...props }), _jsxs(InputGroupAddon, { align: "inline-end", children: [showTrigger && (_jsx(InputGroupButton, { size: "icon-xs", variant: "ghost", render: _jsx(ComboboxTrigger, {}), "data-slot": "input-group-button", className: cn(fieldButtonSize, "group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"), disabled: disabled })), showClear && _jsx(ComboboxClear, { disabled: disabled })] }), children] }));
}
function ComboboxContent({ className, side = "bottom", sideOffset = 6, align = "start", alignOffset = 0, anchor, ...props }) {
    const { container, scope } = usePopupMount();
    return scope.wrap(_jsx(ComboboxPrimitive.Portal, { container: container, children: _jsx(ComboboxPrimitive.Positioner, { side: side, sideOffset: sideOffset, align: align, alignOffset: alignOffset, anchor: anchor, className: popupLayer, children: _jsx(ComboboxPrimitive.Popup, { "data-slot": "combobox-content", ...scope.props, "data-chips": !!anchor, className: cn(popupSurface, popupMotion, "group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] overflow-hidden data-[chips=true]:min-w-(--anchor-width) *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-control-md *:data-[slot=input-group]:border-input/30 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:shadow-none", className), ...props }) }) }));
}
function ComboboxList({ className, ...props }) {
    const layerRef = useHighlightLayer(props.ref);
    return (_jsx(ComboboxPrimitive.List, { "data-slot": "combobox-list", className: cn("highlight-scope max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-list overflow-y-auto overscroll-contain p-1 data-empty:p-0", className), ...props, ref: layerRef }));
}
function ComboboxItem({ className, children, ...props }) {
    return (_jsxs(ComboboxPrimitive.Item, { "data-slot": "combobox-item", className: cn("relative flex w-full cursor-pointer items-center gap-2 rounded-item row-fit ps-1.5 pe-8 text-body outline-hidden select-none data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)", className), ...props, children: [children, _jsx(ComboboxPrimitive.ItemIndicator, { render: _jsx("span", { className: "pointer-events-none absolute inset-e-2 flex size-4 items-center justify-center" }), children: _jsx(CheckIcon, { className: "pointer-events-none" }) })] }));
}
function ComboboxGroup({ className, ...props }) {
    return (_jsx(ComboboxPrimitive.Group, { "data-slot": "combobox-group", className: cn(className), ...props }));
}
function ComboboxLabel({ className, ...props }) {
    return (_jsx(ComboboxPrimitive.GroupLabel, { "data-slot": "combobox-label", className: cn("px-2 py-1.5 text-caption text-muted-foreground", className), ...props }));
}
function ComboboxCollection({ ...props }) {
    return (_jsx(ComboboxPrimitive.Collection, { "data-slot": "combobox-collection", ...props }));
}
function ComboboxEmpty({ className, ...props }) {
    return (_jsx(ComboboxPrimitive.Empty, { "data-slot": "combobox-empty", className: cn("hidden w-full justify-center py-2 text-center text-body text-muted-foreground group-data-empty/combobox-content:flex", className), ...props }));
}
function ComboboxSeparator({ className, ...props }) {
    return (_jsx(ComboboxPrimitive.Separator, { "data-slot": "combobox-separator", className: cn("-mx-1 my-1 h-px bg-border", className), ...props }));
}
function ComboboxChips({ className, size = "default", ...props }) {
    return (_jsx(ComboboxPrimitive.Chips, { "data-slot": "combobox-chips", "data-size": size, className: cn(fieldSurface, "group/combobox-chips flex min-h-control-md flex-wrap items-center gap-1 bg-clip-padding px-2.5 py-[min(--spacing(1),calc((var(--control-md)---spacing(6))/2))] text-body has-data-[slot=combobox-chip]:px-1 data-[size=lg]:min-h-control-lg data-[size=xs]:min-h-control-xs data-[size=xs]:rounded-(--button-radius-xs) data-[size=xs]:px-2 data-[size=xs]:py-px data-[size=xs]:text-caption data-[size=xs]:has-data-[slot=combobox-chip]:px-1 dark:bg-input/30", fieldWithinState, 
        // A chip can hold the focus too.
        "focus-within:border-ring", className), ...props }));
}
function ComboboxChip({ className, children, showRemove = true, ...props }) {
    return (_jsxs(ComboboxPrimitive.Chip, { "data-slot": "combobox-chip", className: cn("flex h-5.25 w-fit items-center justify-center gap-1 rounded-item-sm bg-muted px-1.5 text-caption font-medium whitespace-nowrap text-foreground group-data-[size=xs]/combobox-chips:h-5 has-disabled:pointer-events-none has-data-[slot=combobox-chip-remove]:pe-0", className), ...props, children: [children, showRemove && (_jsx(ComboboxPrimitive.ChipRemove, { "aria-label": typeof children === "string" ? `Remove ${children}` : "Remove", render: _jsx(Button, { variant: "ghost", size: "icon-xs" }), className: "-ms-1 opacity-disabled group-data-[size=xs]/combobox-chips:size-5 hover:opacity-100", "data-slot": "combobox-chip-remove", children: _jsx(XIcon, { className: "pointer-events-none" }) }))] }));
}
function ComboboxChipsInput({ className, ...props }) {
    return (_jsx(ComboboxPrimitive.Input, { "data-slot": "combobox-chip-input", className: cn(textControl, "min-w-16 flex-1 outline-none", 
        // As wide as its text, so it takes a line of its own only when the
        // text needs one. The margin cancels the gap and the least width: an
        // empty one adds nothing to a line the chips fill.
        "supports-[field-sizing:content]:-me-[calc(--spacing(1)+1px)] supports-[field-sizing:content]:field-sizing-content supports-[field-sizing:content]:min-w-px supports-[field-sizing:content]:flex-auto", "group-data-[size=xs]/combobox-chips:h-5 group-data-[size=xs]/combobox-chips:text-caption pointer-coarse:group-data-[size=xs]/combobox-chips:text-[length:max(1rem,var(--type-body))]", className), ...props }));
}
function useComboboxAnchor() {
    return React.useRef(null);
}
export { Combobox, ComboboxInput, ComboboxContent, ComboboxList, ComboboxItem, ComboboxGroup, ComboboxLabel, ComboboxCollection, ComboboxEmpty, ComboboxSeparator, ComboboxChips, ComboboxChip, ComboboxChipsInput, ComboboxTrigger, ComboboxValue, useComboboxAnchor, };
