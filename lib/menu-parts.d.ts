import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
type Placement = Pick<MenuPrimitive.Positioner.Props, "align" | "alignOffset" | "anchor" | "side" | "sideOffset">;
export type MenuContentProps = MenuPrimitive.Popup.Props & Placement;
type MenuPartsOptions = {
    /** Context menus have their own positioner (it follows the pointer). */
    Positioner?: React.ComponentType<MenuPrimitive.Positioner.Props>;
    /** Where the panel opens and how wide it is, per component. */
    content: Placement & {
        className: string;
    };
    /** Extra classes for submenu panels, such as a different min width. */
    subContentClassName?: string;
};
export declare function createMenuParts(slot: string, { Positioner, content, subContentClassName, }: MenuPartsOptions): {
    Portal: ({ ...props }: MenuPrimitive.Portal.Props) => React.JSX.Element;
    Content: ({ align, alignOffset, anchor, side, sideOffset, className, children, ...props }: MenuContentProps) => React.ReactNode;
    Group: ({ className, ...props }: MenuPrimitive.Group.Props) => React.JSX.Element;
    Label: ({ className, inset, ...props }: MenuPrimitive.GroupLabel.Props & {
        inset?: boolean;
    }) => React.JSX.Element;
    Item: ({ className, inset, variant, ...props }: MenuPrimitive.Item.Props & {
        inset?: boolean;
        variant?: "default" | "destructive";
    }) => React.JSX.Element;
    Sub: ({ ...props }: MenuPrimitive.SubmenuRoot.Props) => React.JSX.Element;
    SubTrigger: ({ className, inset, children, ...props }: MenuPrimitive.SubmenuTrigger.Props & {
        inset?: boolean;
    }) => React.JSX.Element;
    SubContent: ({ align, alignOffset, side, sideOffset, className, ...props }: MenuContentProps) => React.JSX.Element;
    CheckboxItem: ({ className, children, checked, inset, ...props }: MenuPrimitive.CheckboxItem.Props & {
        inset?: boolean;
    }) => React.JSX.Element;
    RadioGroup: ({ ...props }: MenuPrimitive.RadioGroup.Props) => React.JSX.Element;
    RadioItem: ({ className, children, inset, ...props }: MenuPrimitive.RadioItem.Props & {
        inset?: boolean;
    }) => React.JSX.Element;
    Separator: ({ className, ...props }: MenuPrimitive.Separator.Props) => React.JSX.Element;
    Shortcut: ({ className, ...props }: React.ComponentProps<"span">) => React.JSX.Element;
};
export {};
