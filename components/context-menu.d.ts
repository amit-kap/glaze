import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
declare function ContextMenu({ ...props }: ContextMenuPrimitive.Root.Props): import("react").JSX.Element;
declare function ContextMenuTrigger({ className, ...props }: ContextMenuPrimitive.Trigger.Props): import("react").JSX.Element;
declare const ContextMenuContent: ({ align, alignOffset, anchor, side, sideOffset, className, children, ...props }: import("../lib/menu-parts.js").MenuContentProps) => import("react").ReactNode;
declare const ContextMenuItem: ({ className, inset, variant, ...props }: ContextMenuPrimitive.Item.Props & {
    inset?: boolean;
    variant?: "default" | "destructive";
}) => import("react").JSX.Element;
declare const ContextMenuCheckboxItem: ({ className, children, checked, inset, ...props }: ContextMenuPrimitive.CheckboxItem.Props & {
    inset?: boolean;
}) => import("react").JSX.Element;
declare const ContextMenuRadioItem: ({ className, children, inset, ...props }: ContextMenuPrimitive.RadioItem.Props & {
    inset?: boolean;
}) => import("react").JSX.Element;
declare const ContextMenuLabel: ({ className, inset, ...props }: ContextMenuPrimitive.GroupLabel.Props & {
    inset?: boolean;
}) => import("react").JSX.Element;
declare const ContextMenuSeparator: ({ className, ...props }: ContextMenuPrimitive.Separator.Props) => import("react").JSX.Element;
declare const ContextMenuShortcut: ({ className, ...props }: React.ComponentProps<"span">) => import("react").JSX.Element;
declare const ContextMenuGroup: ({ className, ...props }: ContextMenuPrimitive.Group.Props) => import("react").JSX.Element;
declare const ContextMenuPortal: ({ ...props }: ContextMenuPrimitive.Portal.Props) => import("react").JSX.Element;
declare const ContextMenuSub: ({ ...props }: ContextMenuPrimitive.SubmenuRoot.Props) => import("react").JSX.Element;
declare const ContextMenuSubContent: ({ align, alignOffset, side, sideOffset, className, ...props }: import("../lib/menu-parts.js").MenuContentProps) => import("react").JSX.Element;
declare const ContextMenuSubTrigger: ({ className, inset, children, ...props }: ContextMenuPrimitive.SubmenuTrigger.Props & {
    inset?: boolean;
}) => import("react").JSX.Element;
declare const ContextMenuRadioGroup: ({ ...props }: ContextMenuPrimitive.RadioGroup.Props) => import("react").JSX.Element;
export { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuCheckboxItem, ContextMenuRadioItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuShortcut, ContextMenuGroup, ContextMenuPortal, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, ContextMenuRadioGroup, };
