"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { ChevronRightIcon, CheckIcon } from "lucide-react";
import { returnMenuFocus } from "./menu-focus.js";
import { cn } from "./utils.js";
import { popupLayer, popupMotion, popupSurface, } from "./popup-styles.js";
import { useHighlightLayer } from "../hooks/use-highlight-layer.js";
import { usePortalContainer } from "../components/portal-container.js";
import { usePopupMount } from "./popup-scope.js";
export function createMenuParts(slot, { Positioner = MenuPrimitive.Positioner, content, subContentClassName, }) {
    function Portal({ ...props }) {
        const container = usePortalContainer();
        return (_jsx(MenuPrimitive.Portal, { container: container, "data-slot": `${slot}-portal`, ...props }));
    }
    function Content({ align = content.align, alignOffset = content.alignOffset, anchor, side = content.side, sideOffset = content.sideOffset, className, children, ...props }) {
        const layerRef = useHighlightLayer();
        const { container, scope } = usePopupMount();
        return scope.wrap(_jsx(MenuPrimitive.Portal, { container: container, children: _jsx(Positioner, { className: `${popupLayer} outline-none`, align: align, alignOffset: alignOffset, anchor: anchor, side: side, sideOffset: sideOffset, children: _jsx(MenuPrimitive.Popup, { "data-slot": `${slot}-content`, ...scope.props, finalFocus: returnMenuFocus, className: cn(popupMotion, popupSurface, "z-overlay flex max-h-(--available-height) flex-col overflow-hidden outline-none", content.className, className), ...props, children: _jsx("div", { ref: layerRef, className: "highlight-scope list-stack min-h-0 flex-1 scroll-list overflow-x-hidden overflow-y-auto p-1 in-data-closed:overflow-hidden", children: children }) }) }) }));
    }
    function Group({ className, ...props }) {
        return (_jsx(MenuPrimitive.Group, { "data-slot": `${slot}-group`, className: cn("list-stack", className), ...props }));
    }
    function Label({ className, inset, ...props }) {
        return (_jsx(MenuPrimitive.GroupLabel, { "data-slot": `${slot}-label`, "data-inset": inset, className: cn("px-1.5 py-1 text-caption font-medium text-muted-foreground data-inset:ps-7", className), ...props }));
    }
    function Item({ className, inset, variant = "default", ...props }) {
        return (_jsx(MenuPrimitive.Item, { "data-slot": `${slot}-item`, "data-inset": inset, "data-variant": variant, className: cn("group/menu-item relative flex cursor-pointer items-center gap-1.5 rounded-item px-1.5 row-fit text-body outline-hidden select-none focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:ps-7 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:text-destructive data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size) data-[variant=destructive]:*:[svg]:text-destructive", className), ...props }));
    }
    function Sub({ ...props }) {
        return _jsx(MenuPrimitive.SubmenuRoot, { "data-slot": `${slot}-sub`, ...props });
    }
    function SubTrigger({ className, inset, children, ...props }) {
        return (_jsxs(MenuPrimitive.SubmenuTrigger, { "data-slot": `${slot}-sub-trigger`, "data-inset": inset, className: cn("flex cursor-pointer items-center gap-1.5 rounded-item px-1.5 row-fit text-body outline-hidden select-none focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:ps-7 data-popup-open:bg-hover-fill data-popup-open:text-accent-foreground data-open:bg-hover-fill data-open:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)", className), ...props, children: [children, _jsx(ChevronRightIcon, { className: "ms-auto rtl:rotate-180" })] }));
    }
    function SubContent({ align = "start", alignOffset = -3, side = "right", sideOffset = 0, className, ...props }) {
        return (_jsx(Content, { "data-slot": `${slot}-sub-content`, className: cn("w-auto min-w-24", subContentClassName, className), align: align, alignOffset: alignOffset, side: side, sideOffset: sideOffset, ...props }));
    }
    // The check and radio marks sit at the end of the row.
    function CheckboxItem({ className, children, checked, inset, ...props }) {
        return (_jsxs(MenuPrimitive.CheckboxItem, { "data-slot": `${slot}-checkbox-item`, "data-inset": inset, className: cn("relative flex cursor-pointer items-center gap-1.5 rounded-item row-fit ps-1.5 pe-8 text-body outline-hidden select-none focus:text-accent-foreground focus:**:text-accent-foreground data-inset:ps-7 data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)", className), checked: checked, ...props, children: [_jsx("span", { className: "pointer-events-none absolute inset-e-2 flex items-center justify-center", "data-slot": `${slot}-checkbox-item-indicator`, children: _jsx(MenuPrimitive.CheckboxItemIndicator, { children: _jsx(CheckIcon, {}) }) }), children] }));
    }
    function RadioGroup({ ...props }) {
        return (_jsx(MenuPrimitive.RadioGroup, { "data-slot": `${slot}-radio-group`, ...props }));
    }
    function RadioItem({ className, children, inset, ...props }) {
        return (_jsxs(MenuPrimitive.RadioItem, { "data-slot": `${slot}-radio-item`, "data-inset": inset, className: cn("relative flex cursor-pointer items-center gap-1.5 rounded-item row-fit ps-1.5 pe-8 text-body outline-hidden select-none focus:text-accent-foreground focus:**:text-accent-foreground data-inset:ps-7 data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)", className), ...props, children: [_jsx("span", { className: "pointer-events-none absolute inset-e-2 flex items-center justify-center", "data-slot": `${slot}-radio-item-indicator`, children: _jsx(MenuPrimitive.RadioItemIndicator, { children: _jsx(CheckIcon, {}) }) }), children] }));
    }
    function Separator({ className, ...props }) {
        return (_jsx(MenuPrimitive.Separator, { "data-slot": `${slot}-separator`, className: cn("-mx-1 my-1 h-px bg-border", className), ...props }));
    }
    function Shortcut({ className, ...props }) {
        return (_jsx("span", { "data-slot": `${slot}-shortcut`, className: cn("ms-auto text-caption tracking-shortcut text-muted-foreground group-focus/menu-item:text-accent-foreground", className), ...props }));
    }
    return {
        Portal,
        Content,
        Group,
        Label,
        Item,
        Sub,
        SubTrigger,
        SubContent,
        CheckboxItem,
        RadioGroup,
        RadioItem,
        Separator,
        Shortcut,
    };
}
