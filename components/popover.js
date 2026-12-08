import { jsx as _jsx } from "react/jsx-runtime";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn } from "../lib/utils.js";
import { usePortalContainer } from "./portal-container.js";
function Popover({ ...props }) {
    return _jsx(PopoverPrimitive.Root, { "data-slot": "popover", ...props });
}
function PopoverTrigger({ ...props }) {
    return _jsx(PopoverPrimitive.Trigger, { "data-slot": "popover-trigger", ...props });
}
function PopoverContent({ className, align = "center", alignOffset = 0, side = "bottom", sideOffset = 4, sticky, anchor, collisionPadding, collisionAvoidance, ...props }) {
    const container = usePortalContainer();
    return (_jsx(PopoverPrimitive.Portal, { container: container, children: _jsx(PopoverPrimitive.Positioner, { align: align, alignOffset: alignOffset, side: side, sideOffset: sideOffset, sticky: sticky, anchor: anchor, collisionPadding: collisionPadding, collisionAvoidance: collisionAvoidance, className: "isolate z-overlay", children: _jsx(PopoverPrimitive.Popup, { "data-slot": "popover-content", className: cn("z-overlay flex w-72 origin-(--transform-origin) flex-col gap-2.5 rounded-floating bg-popover p-2.5 text-body text-popover-foreground shadow-floating ring-1 ring-foreground/10 outline-hidden duration-(--duration-fade-fast) data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:duration-(--duration-exit-fast) data-closed:fade-out-0 data-closed:zoom-out-95", className), ...props }) }) }));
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
