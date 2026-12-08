"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { cn } from "../lib/utils.js";
import { fieldState, fieldStateQuiet } from "../lib/control-styles.js";
import { useHighlightLayer } from "../hooks/use-highlight-layer.js";
import { ChevronDownIcon, CheckIcon, ChevronUpIcon } from "lucide-react";
import { usePortalContainer } from "./portal-container.js";
const Select = SelectPrimitive.Root;
function SelectGroup({ className, ...props }) {
    return (_jsx(SelectPrimitive.Group, { "data-slot": "select-group", className: cn("scroll-my-1", className), ...props }));
}
function SelectValue({ className, ...props }) {
    return (_jsx(SelectPrimitive.Value, { "data-slot": "select-value", className: cn("flex flex-1 text-start", className), ...props }));
}
function SelectTrigger({ className, size = "default", variant = "default", children, ...props }) {
    return (_jsxs(SelectPrimitive.Trigger, { "data-slot": "select-trigger", "data-size": size, "data-variant": variant, className: cn("flex w-fit items-center justify-between gap-1.5 rounded-control border border-input bg-(--input-fill) py-2 ps-2.5 pe-2 text-body whitespace-nowrap transition-colors outline-none select-none data-placeholder:text-muted-foreground data-[size=default]:h-control-md data-[size=mini]:h-control-xs data-[size=mini]:gap-1 data-[size=mini]:rounded-(--button-radius-xs) data-[size=mini]:py-0 data-[size=mini]:ps-2 data-[size=mini]:pe-1.5 data-[size=mini]:text-caption data-[size=sm]:h-control-sm data-[size=sm]:rounded-(--button-radius-xs) *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)", variant === "quiet" ? fieldStateQuiet : fieldState, className), ...props, children: [children, _jsx(SelectPrimitive.Icon, { className: "pointer-events-none flex text-muted-foreground", children: _jsx(ChevronDownIcon, { className: "size-4 in-data-[size=mini]:size-3.5" }) })] }));
}
function SelectContent({ className, children, side = "bottom", sideOffset = 4, align = "center", alignOffset = 0, alignItemWithTrigger = true, ...props }) {
    const layerRef = useHighlightLayer(props.ref);
    const container = usePortalContainer();
    return (_jsx(SelectPrimitive.Portal, { container: container, children: _jsx(SelectPrimitive.Positioner, { side: side, sideOffset: sideOffset, align: align, alignOffset: alignOffset, alignItemWithTrigger: alignItemWithTrigger, className: "isolate z-overlay", children: _jsxs(SelectPrimitive.Popup, { "data-slot": "select-content", "data-align-trigger": alignItemWithTrigger, className: cn("highlight-scope relative isolate z-overlay max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-floating bg-popover text-popover-foreground shadow-floating ring-1 ring-foreground/10 duration-(--duration-fade-fast) data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:duration-(--duration-exit-fast) data-closed:fade-out-0 data-closed:zoom-out-95", className), ...props, ref: layerRef, children: [_jsx(SelectScrollUpButton, {}), _jsx(SelectPrimitive.List, { className: "p-1", children: children }), _jsx(SelectScrollDownButton, {})] }) }) }));
}
function SelectLabel({ className, ...props }) {
    return (_jsx(SelectPrimitive.GroupLabel, { "data-slot": "select-label", className: cn("px-1.5 py-1 text-caption text-muted-foreground", className), ...props }));
}
function SelectItem({ className, children, ...props }) {
    return (_jsxs(SelectPrimitive.Item, { "data-slot": "select-item", className: cn("relative flex w-full cursor-pointer items-center gap-1.5 rounded-item py-1 ps-1.5 pe-8 text-body outline-hidden select-none focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size) *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2", className), ...props, children: [_jsx(SelectPrimitive.ItemText, { className: "flex flex-1 shrink-0 gap-2 whitespace-nowrap", children: children }), _jsx(SelectPrimitive.ItemIndicator, { render: _jsx("span", { className: "pointer-events-none absolute inset-e-2 flex size-4 items-center justify-center" }), children: _jsx(CheckIcon, { className: "pointer-events-none" }) })] }));
}
function SelectSeparator({ className, ...props }) {
    return (_jsx(SelectPrimitive.Separator, { "data-slot": "select-separator", className: cn("pointer-events-none -mx-1 my-1 h-px bg-border", className), ...props }));
}
function SelectScrollUpButton({ className, ...props }) {
    return (_jsx(SelectPrimitive.ScrollUpArrow, { "data-slot": "select-scroll-up-button", className: cn("top-0 z-raised flex w-full items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4", className), ...props, children: _jsx(ChevronUpIcon, {}) }));
}
function SelectScrollDownButton({ className, ...props }) {
    return (_jsx(SelectPrimitive.ScrollDownArrow, { "data-slot": "select-scroll-down-button", className: cn("bottom-0 z-raised flex w-full items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4", className), ...props, children: _jsx(ChevronDownIcon, {}) }));
}
export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue, };
