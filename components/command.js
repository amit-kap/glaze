"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";
import { cn } from "../lib/utils.js";
import { useHighlightLayer } from "../hooks/use-highlight-layer.js";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, } from "./dialog.js";
import { InputGroup, InputGroupAddon, } from "./input-group.js";
import { SearchIcon, CheckIcon } from "lucide-react";
function Command({ className, ...props }) {
    return (_jsx(CommandPrimitive, { "data-slot": "command", className: cn("flex size-full flex-col overflow-hidden rounded-container! bg-popover p-1 text-popover-foreground", className), ...props }));
}
function CommandDialog({ title = "Command Palette", description = "Search for a command to run...", children, className, showCloseButton = false, ...props }) {
    return (_jsxs(Dialog, { ...props, children: [_jsxs(DialogHeader, { className: "sr-only", children: [_jsx(DialogTitle, { children: title }), _jsx(DialogDescription, { children: description })] }), _jsx(DialogContent, { className: cn("top-1/3 translate-y-0 overflow-hidden rounded-container! p-0", className), showCloseButton: showCloseButton, children: children })] }));
}
function CommandInput({ className, ...props }) {
    return (_jsx("div", { "data-slot": "command-input-wrapper", className: "p-1 pb-0", children: _jsxs(InputGroup, { className: "h-control-md! rounded-control! border-input/30 bg-input/30 shadow-none! *:data-[slot=input-group-addon]:ps-2!", children: [_jsx(CommandPrimitive.Input, { "data-slot": "command-input", className: cn("w-full text-body outline-hidden disabled:opacity-disabled", className), ...props }), _jsx(InputGroupAddon, { children: _jsx(SearchIcon, { className: "size-(--icon-size) shrink-0 opacity-disabled" }) })] }) }));
}
// cmdk scrolls its selected row with scrollIntoView, which scrolls every
// ancestor up to the page, not only the list. Rows in a Glaze Command scroll
// the list itself and leave the page where it is.
function scrollRowInList(row, list) {
    const rowRect = row.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    const style = getComputedStyle(list);
    // The rects are as drawn, so smaller while a dialog is still zooming open;
    // scrollTop and the scroll padding are not.
    const scale = listRect.height / list.offsetHeight || 1;
    const above = (rowRect.top - listRect.top) / scale;
    const below = (rowRect.bottom - listRect.bottom) / scale;
    const top = above - (parseFloat(style.scrollPaddingTop) || 0);
    const bottom = below + (parseFloat(style.scrollPaddingBottom) || 0);
    if (top < 0)
        list.scrollTop += top;
    else if (bottom > 0)
        list.scrollTop += bottom;
}
function keepScrollInList(list) {
    const patch = (row) => {
        if (!(row instanceof HTMLElement))
            return;
        row.scrollIntoView = () => scrollRowInList(row, list);
    };
    const patchAll = () => list.querySelectorAll("[cmdk-item], [cmdk-group-heading]").forEach(patch);
    patchAll();
    const rows = new MutationObserver(patchAll);
    rows.observe(list, { childList: true, subtree: true });
    return () => rows.disconnect();
}
function CommandList({ className, ref, ...props }) {
    // cmdk marks the current row data-selected="true" (the others "false"),
    // for the pointer and the arrows alike. cmdk wraps the ref it is given in a
    // new function on every render, which would re-attach the layer on every
    // key press (and cut its travel short), so the layer attaches from an
    // effect on a ref object instead.
    const listRef = React.useRef(null);
    React.useImperativeHandle(ref, () => listRef.current);
    const attachLayer = useHighlightLayer(undefined, {
        selector: '[cmdk-item][data-selected="true"]',
        attribute: "data-selected",
    });
    React.useLayoutEffect(() => {
        if (!listRef.current)
            return;
        return keepScrollInList(listRef.current);
    }, []);
    React.useEffect(() => {
        return attachLayer(listRef.current);
    }, [attachLayer]);
    return (_jsx(CommandPrimitive.List, { ref: listRef, "data-slot": "command-list", className: cn("highlight-scope max-h-72 scroll-list overflow-x-hidden overflow-y-auto outline-none [&_[cmdk-list-sizer]]:list-stack", className), ...props }));
}
function CommandEmpty({ className, ...props }) {
    return (_jsx(CommandPrimitive.Empty, { "data-slot": "command-empty", className: cn("py-6 text-center text-body", className), ...props }));
}
function CommandGroup({ className, ...props }) {
    return (_jsx(CommandPrimitive.Group, { "data-slot": "command-group", className: cn("overflow-hidden p-1 text-foreground **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-caption **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground **:[[cmdk-group-items]]:list-stack", className), ...props }));
}
function CommandSeparator({ className, ...props }) {
    return (_jsx(CommandPrimitive.Separator, { "data-slot": "command-separator", className: cn("-mx-1 h-px bg-border", className), ...props }));
}
function CommandItem({ className, children, ...props }) {
    return (_jsxs(CommandPrimitive.Item, { "data-slot": "command-item", className: cn("group/command-item relative flex cursor-pointer items-center gap-2 rounded-item-sm px-2 row-fit text-body outline-hidden select-none [--row-fit:var(--control-md)] in-data-[slot=dialog-content]:rounded-control! data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-disabled data-selected:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size) data-selected:*:[svg]:text-foreground", className), ...props, children: [children, _jsx(CheckIcon, { className: "ms-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" })] }));
}
function CommandShortcut({ className, ...props }) {
    return (_jsx("span", { "data-slot": "command-shortcut", className: cn("ms-auto text-caption tracking-shortcut text-muted-foreground group-data-selected/command-item:text-foreground", className), ...props }));
}
export { Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut, CommandSeparator, };
