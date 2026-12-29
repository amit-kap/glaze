"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { cn } from "../lib/utils.js";
import { fieldHoverOverAction, fieldHoverOverActionQuiet, fieldInherited, fieldSize, fieldState, fieldStateQuiet, fieldSurface, } from "../lib/control-styles.js";
import { popupLayer, popupMotion, popupSurface, } from "../lib/popup-styles.js";
import { HoverActionRoom, HoverActionTrigger, } from "../lib/hover-action.js";
import { useHighlightLayer } from "../hooks/use-highlight-layer.js";
import { ChevronDownIcon, CheckIcon, ChevronUpIcon } from "lucide-react";
import { usePopupMount } from "../lib/popup-scope.js";
const Select = SelectPrimitive.Root;
// A flex box draws no ellipsis, so a value that is only text is a block. Its direction is
// the text's own, to show its start, and `match-parent` keeps it on the field's side
// (Chrome and Safari know it with the prefix only).
const textValue = "text-start *:data-[slot=select-value]:not-has-[*]:block *:data-[slot=select-value]:not-has-[*]:truncate *:data-[slot=select-value]:not-has-[*]:[unicode-bidi:plaintext] *:data-[slot=select-value]:not-has-[*]:[text-align:-webkit-match-parent] *:data-[slot=select-value]:not-has-[*]:supports-[text-align:match-parent]:[text-align:match-parent]";
function SelectGroup({ className, ...props }) {
    return (_jsx(SelectPrimitive.Group, { "data-slot": "select-group", className: cn("scroll-my-1", className), ...props }));
}
/**
 * The shown value. Text alone ends in an ellipsis when it is too long. Beside an icon or
 * another element, wrap the text so that it can too:
 * `<span dir="auto" className="truncate">{label}</span>`.
 */
function SelectValue({ className, ...props }) {
    return (_jsx(SelectPrimitive.Value, { "data-slot": "select-value", className: cn("flex flex-1 text-start", className), ...props }));
}
function SelectTrigger({ className, size = "default", variant = "default", inherited = false, hoverAction, ref, children, ...props }) {
    return (_jsx(HoverActionTrigger, { action: hoverAction, slot: props["data-slot"] ?? "select-trigger", xs: size === "xs", className: typeof className === "string" ? className : undefined, triggerRef: ref, hoverClassName: variant === "quiet" ? fieldHoverOverActionQuiet : fieldHoverOverAction, children: _jsxs(SelectPrimitive.Trigger, { "data-slot": "select-trigger", "data-size": size, "data-variant": variant, "data-inherited": inherited ? "" : undefined, className: cn(fieldSurface, fieldSize.default, "flex w-fit items-center justify-between gap-1.5 py-2 ps-2.5 pe-2 text-body whitespace-nowrap select-none data-placeholder:text-muted-foreground data-[size=default]:h-control-md data-[size=lg]:h-control-lg data-[size=xs]:h-control-xs data-[size=xs]:gap-1 data-[size=xs]:rounded-(--button-radius-xs) data-[size=xs]:py-0 data-[size=xs]:ps-2 data-[size=xs]:pe-1.5 data-[size=xs]:text-caption *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)", textValue, variant === "quiet" ? fieldStateQuiet : fieldState, 
            // An icon beside the value keeps its colour.
            inherited && [
                fieldInherited,
                "[&>svg:not([class*='text-'])]:text-foreground",
            ]), ...props, children: [children, _jsx(HoverActionRoom, {}), _jsx(SelectPrimitive.Icon, { "data-slot": "select-icon", className: "pointer-events-none flex text-muted-foreground", children: _jsx(ChevronDownIcon, { className: "size-(--icon-size)" }) })] }) }));
}
function SelectContent({ className, children, side = "bottom", sideOffset = 4, align = "center", alignOffset = 0, alignItemWithTrigger = true, ...props }) {
    const layerRef = useHighlightLayer();
    const { container, scope } = usePopupMount();
    return scope.wrap(_jsx(SelectPrimitive.Portal, { container: container, children: _jsx(SelectPrimitive.Positioner, { side: side, sideOffset: sideOffset, align: align, alignOffset: alignOffset, alignItemWithTrigger: alignItemWithTrigger, className: popupLayer, children: _jsx(SelectPrimitive.Popup, { "data-slot": "select-content", ...scope.props, "data-align-trigger": alignItemWithTrigger, className: cn(popupSurface, popupMotion, "relative isolate z-overlay flex max-h-(--available-height) w-(--anchor-width) min-w-36 flex-col overflow-hidden data-[align-trigger=true]:animate-none", className), ...props, children: _jsx(SelectPrimitive.List, { ref: layerRef, className: "highlight-scope min-h-0 flex-1 scroll-list overflow-x-hidden overflow-y-auto p-1", children: children }) }) }) }));
}
function SelectLabel({ className, ...props }) {
    return (_jsx(SelectPrimitive.GroupLabel, { "data-slot": "select-label", className: cn("px-1.5 py-1 text-caption text-muted-foreground", className), ...props }));
}
function SelectItem({ className, children, ...props }) {
    return (_jsxs(SelectPrimitive.Item, { "data-slot": "select-item", className: cn("relative flex w-full cursor-pointer items-center gap-1.5 rounded-item row-fit ps-1.5 pe-8 text-body outline-hidden select-none focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size) *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2", className), ...props, children: [_jsx(SelectPrimitive.ItemText, { className: "flex flex-1 shrink-0 gap-2 whitespace-nowrap", children: children }), _jsx(SelectPrimitive.ItemIndicator, { render: _jsx("span", { className: "pointer-events-none absolute inset-e-2 flex size-4 items-center justify-center" }), children: _jsx(CheckIcon, { className: "pointer-events-none" }) })] }));
}
function SelectSeparator({ className, ...props }) {
    return (_jsx(SelectPrimitive.Separator, { "data-slot": "select-separator", className: cn("pointer-events-none -mx-1 my-1 h-px bg-border", className), ...props }));
}
// Exported for compatibility, but SelectContent no longer renders them: the
// list fades where it has more rows (decision 34).
function SelectScrollUpButton({ className, ...props }) {
    return (_jsx(SelectPrimitive.ScrollUpArrow, { "data-slot": "select-scroll-up-button", className: cn("top-0 z-raised flex w-full items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-(--icon-size)", className), ...props, children: _jsx(ChevronUpIcon, {}) }));
}
function SelectScrollDownButton({ className, ...props }) {
    return (_jsx(SelectPrimitive.ScrollDownArrow, { "data-slot": "select-scroll-down-button", className: cn("bottom-0 z-raised flex w-full items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-(--icon-size)", className), ...props, children: _jsx(ChevronDownIcon, {}) }));
}
export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue, };
