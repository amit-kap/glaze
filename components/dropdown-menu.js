"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { createMenuParts } from "../lib/menu-parts.js";
const parts = createMenuParts("dropdown-menu", {
    content: {
        align: "start",
        alignOffset: 0,
        side: "bottom",
        sideOffset: 4,
        className: "w-(--anchor-width) min-w-32",
    },
});
function DropdownMenu({ ...props }) {
    return _jsx(MenuPrimitive.Root, { "data-slot": "dropdown-menu", ...props });
}
function DropdownMenuTrigger({ ...props }) {
    return _jsx(MenuPrimitive.Trigger, { "data-slot": "dropdown-menu-trigger", ...props });
}
const DropdownMenuPortal = parts.Portal;
const DropdownMenuContent = parts.Content;
const DropdownMenuGroup = parts.Group;
const DropdownMenuLabel = parts.Label;
const DropdownMenuItem = parts.Item;
const DropdownMenuCheckboxItem = parts.CheckboxItem;
const DropdownMenuRadioGroup = parts.RadioGroup;
const DropdownMenuRadioItem = parts.RadioItem;
const DropdownMenuSeparator = parts.Separator;
const DropdownMenuShortcut = parts.Shortcut;
const DropdownMenuSub = parts.Sub;
const DropdownMenuSubTrigger = parts.SubTrigger;
const DropdownMenuSubContent = parts.SubContent;
export { DropdownMenu, DropdownMenuPortal, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, };
