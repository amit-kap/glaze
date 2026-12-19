import { Menu as MenuPrimitive } from "@base-ui/react/menu";
declare function DropdownMenu({ ...props }: MenuPrimitive.Root.Props): import("react").JSX.Element;
declare function DropdownMenuTrigger({ ...props }: MenuPrimitive.Trigger.Props): import("react").JSX.Element;
declare const DropdownMenuPortal: ({ ...props }: MenuPrimitive.Portal.Props) => import("react").JSX.Element;
declare const DropdownMenuContent: ({ align, alignOffset, anchor, side, sideOffset, className, children, ...props }: import("../lib/menu-parts.js").MenuContentProps) => import("react").ReactNode;
declare const DropdownMenuGroup: ({ className, ...props }: MenuPrimitive.Group.Props) => import("react").JSX.Element;
declare const DropdownMenuLabel: ({ className, inset, ...props }: MenuPrimitive.GroupLabel.Props & {
    inset?: boolean;
}) => import("react").JSX.Element;
declare const DropdownMenuItem: ({ className, inset, variant, ...props }: MenuPrimitive.Item.Props & {
    inset?: boolean;
    variant?: "default" | "destructive";
}) => import("react").JSX.Element;
declare const DropdownMenuCheckboxItem: ({ className, children, checked, inset, ...props }: MenuPrimitive.CheckboxItem.Props & {
    inset?: boolean;
}) => import("react").JSX.Element;
declare const DropdownMenuRadioGroup: ({ ...props }: MenuPrimitive.RadioGroup.Props) => import("react").JSX.Element;
declare const DropdownMenuRadioItem: ({ className, children, inset, ...props }: MenuPrimitive.RadioItem.Props & {
    inset?: boolean;
}) => import("react").JSX.Element;
declare const DropdownMenuSeparator: ({ className, ...props }: MenuPrimitive.Separator.Props) => import("react").JSX.Element;
declare const DropdownMenuShortcut: ({ className, ...props }: React.ComponentProps<"span">) => import("react").JSX.Element;
declare const DropdownMenuSub: ({ ...props }: MenuPrimitive.SubmenuRoot.Props) => import("react").JSX.Element;
declare const DropdownMenuSubTrigger: ({ className, inset, children, ...props }: MenuPrimitive.SubmenuTrigger.Props & {
    inset?: boolean;
}) => import("react").JSX.Element;
declare const DropdownMenuSubContent: ({ align, alignOffset, side, sideOffset, className, ...props }: import("../lib/menu-parts.js").MenuContentProps) => import("react").JSX.Element;
export { DropdownMenu, DropdownMenuPortal, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, };
