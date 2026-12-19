"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn } from "../lib/utils.js";
import { popupLayer, popupMotion, popupSurface, } from "../lib/popup-styles.js";
import { usePopupMount } from "../lib/popup-scope.js";
function Popover({ ...props }) {
    return _jsx(PopoverPrimitive.Root, { "data-slot": "popover", ...props });
}
/**
 * Opens on click. Set `openOnHover` to open on hover too, like a preview card;
 * `delay` (ms before opening) and `closeDelay` (ms before closing) tune it.
 * Both need `openOnHover`.
 */
function PopoverTrigger({ ...props }) {
    return _jsx(PopoverPrimitive.Trigger, { "data-slot": "popover-trigger", ...props });
}
function PopoverContent({ className, align = "center", alignOffset = 0, side = "bottom", sideOffset = 4, sticky, anchor, collisionPadding, collisionAvoidance, ...props }) {
    const { container, scope } = usePopupMount();
    return scope.wrap(_jsx(PopoverPrimitive.Portal, { container: container, children: _jsx(PopoverPrimitive.Positioner, { align: align, alignOffset: alignOffset, side: side, sideOffset: sideOffset, sticky: sticky, anchor: anchor, collisionPadding: collisionPadding, collisionAvoidance: collisionAvoidance, className: popupLayer, children: _jsx(PopoverPrimitive.Popup, { "data-slot": "popover-content", ...scope.props, className: cn(popupSurface, popupMotion, "z-overlay flex w-72 flex-col gap-2.5 p-2.5 text-body outline-hidden", className), ...props }) }) }));
}
function PopoverHeader({ className, ...props }) {
    return (_jsx("div", { "data-slot": "popover-header", className: cn("flex flex-col gap-0.5 text-body", className), ...props }));
}
function PopoverTitle({ className, ...props }) {
    return (_jsx(PopoverPrimitive.Title, { "data-slot": "popover-title", className: cn("font-medium", className), ...props }));
}
function PopoverDescription({ className, ...props }) {
    return (_jsx(PopoverPrimitive.Description, { "data-slot": "popover-description", className: cn("text-muted-foreground", className), ...props }));
}
export { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger, };
