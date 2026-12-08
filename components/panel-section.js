"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Collapsible, CollapsibleContent, CollapsibleTrigger, } from "./collapsible.js";
import { cn } from "../lib/utils.js";
import { ChevronDown } from "lucide-react";
function PanelSection({ className, title, actions, open, defaultOpen = true, onOpenChange, divided = true, children, ...props }) {
    return (_jsxs(Collapsible, { open: open, defaultOpen: defaultOpen, onOpenChange: onOpenChange, render: _jsx("section", { ...props }), "data-slot": "panel-section", className: cn("group/panel-section flex min-h-0 flex-col", divided && "border-t", className), children: [_jsxs("div", { "data-slot": "panel-section-header", className: "flex h-control-lg shrink-0 items-center gap-1 ps-[calc(var(--panel-padding)-var(--spacing))] pe-(--panel-padding)", children: [_jsxs(CollapsibleTrigger, { "data-slot": "panel-section-trigger", className: "group/trigger flex h-control-sm min-w-0 flex-1 cursor-default items-center gap-1 rounded-item px-1 text-start text-body font-medium outline-none focus-visible:ring-1 focus-visible:ring-ring", children: [_jsx(ChevronDown, { "aria-hidden": "true", className: "size-3 shrink-0 -rotate-90 text-muted-foreground transition-transform group-data-[panel-open]/trigger:rotate-0" }), _jsx("span", { className: "truncate group-data-[closed]/panel-section:text-muted-foreground", children: title })] }), actions ? (_jsx("div", { "data-slot": "panel-section-actions", className: "flex shrink-0 items-center gap-0.5", children: actions })) : null] }), _jsx(CollapsibleContent, { "data-slot": "panel-section-content", className: "min-h-0", children: children })] }));
}
export { PanelSection };
