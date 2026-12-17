import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { Menubar as MenubarPrimitive } from "@base-ui/react/menubar";
declare function Menubar({ className, ...props }: MenubarPrimitive.Props): React.JSX.Element;
declare function MenubarMenu({ ...props }: MenuPrimitive.Root.Props): React.JSX.Element;
declare function MenubarTrigger({ className, ...props }: MenuPrimitive.Trigger.Props): React.JSX.Element;
declare const MenubarGroup: ({ className, ...props }: MenuPrimitive.Group.Props) => React.JSX.Element;
declare const MenubarPortal: ({ ...props }: MenuPrimitive.Portal.Props) => React.JSX.Element;
declare const MenubarContent: ({ align, alignOffset, anchor, side, sideOffset, className, ...props }: import("../lib/menu-parts.js").MenuContentProps) => React.JSX.Element;
declare const MenubarItem: ({ className, inset, variant, ...props }: MenuPrimitive.Item.Props & {
    inset?: boolean;
    variant?: "default" | "destructive";
}) => React.JSX.Element;
declare const MenubarCheckboxItem: ({ className, children, checked, inset, ...props }: MenuPrimitive.CheckboxItem.Props & {
    inset?: boolean;
}) => React.JSX.Element;
declare const MenubarRadioGroup: ({ ...props }: MenuPrimitive.RadioGroup.Props) => React.JSX.Element;
declare const MenubarRadioItem: ({ className, children, inset, ...props }: MenuPrimitive.RadioItem.Props & {
    inset?: boolean;
}) => React.JSX.Element;
declare const MenubarLabel: ({ className, inset, ...props }: MenuPrimitive.GroupLabel.Props & {
    inset?: boolean;
}) => React.JSX.Element;
declare const MenubarSeparator: ({ className, ...props }: MenuPrimitive.Separator.Props) => React.JSX.Element;
declare const MenubarShortcut: ({ className, ...props }: React.ComponentProps<"span">) => React.JSX.Element;
declare const MenubarSub: ({ ...props }: MenuPrimitive.SubmenuRoot.Props) => React.JSX.Element;
declare const MenubarSubTrigger: ({ className, inset, children, ...props }: MenuPrimitive.SubmenuTrigger.Props & {
    inset?: boolean;
}) => React.JSX.Element;
declare const MenubarSubContent: ({ align, alignOffset, side, sideOffset, className, ...props }: import("../lib/menu-parts.js").MenuContentProps) => React.JSX.Element;
export { Menubar, MenubarPortal, MenubarMenu, MenubarTrigger, MenubarContent, MenubarGroup, MenubarSeparator, MenubarLabel, MenubarItem, MenubarShortcut, MenubarCheckboxItem, MenubarRadioGroup, MenubarRadioItem, MenubarSub, MenubarSubTrigger, MenubarSubContent, };
