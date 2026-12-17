"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { ChevronRightIcon, CheckIcon } from "lucide-react"
import { returnMenuFocus } from "@amit-kap/glaze/lib/menu-focus"
import { cn } from "@amit-kap/glaze/lib/utils"
import { popupMotion, popupSurface } from "@amit-kap/glaze/lib/popup-styles"
import { useHighlightLayer } from "@amit-kap/glaze/hooks/use-highlight-layer"
import { usePortalContainer } from "@amit-kap/glaze/components/portal-container"
import { usePopupScope } from "@amit-kap/glaze/lib/popup-scope"

// The menu parts that dropdown-menu, context-menu and menubar share. In Base UI
// the context menu's parts are Menu's parts (only Root, Trigger and Positioner
// differ), so one set is written once and each component names it with its own
// data-slot prefix.

type Placement = Pick<
  MenuPrimitive.Positioner.Props,
  "align" | "alignOffset" | "anchor" | "side" | "sideOffset"
>

export type MenuContentProps = MenuPrimitive.Popup.Props & Placement

type MenuPartsOptions = {
  /** Context menus have their own positioner (it follows the pointer). */
  Positioner?: React.ComponentType<MenuPrimitive.Positioner.Props>
  /** Where the panel opens and how wide it is, per component. */
  content: Placement & { className: string }
  /** Extra classes for submenu panels, such as a different min width. */
  subContentClassName?: string
}

export function createMenuParts(
  slot: string,
  {
    Positioner = MenuPrimitive.Positioner,
    content,
    subContentClassName,
  }: MenuPartsOptions
) {
  function Portal({ ...props }: MenuPrimitive.Portal.Props) {
    const container = usePortalContainer()
    return (
      <MenuPrimitive.Portal
        container={container}
        data-slot={`${slot}-portal`}
        {...props}
      />
    )
  }

  function Content({
    align = content.align,
    alignOffset = content.alignOffset,
    anchor,
    side = content.side,
    sideOffset = content.sideOffset,
    className,
    children,
    ...props
  }: MenuContentProps) {
    const layerRef = useHighlightLayer<HTMLDivElement>()
    const container = usePortalContainer()
    const scope = usePopupScope()
    return scope.wrap(
      <MenuPrimitive.Portal container={container}>
        <Positioner
          className="isolate z-overlay outline-none"
          align={align}
          alignOffset={alignOffset}
          anchor={anchor}
          side={side}
          sideOffset={sideOffset}
        >
          <MenuPrimitive.Popup
            data-slot={`${slot}-content`}
            {...scope.props}
            finalFocus={returnMenuFocus}
            className={cn(
              popupMotion,
              popupSurface,
              "z-overlay flex max-h-(--available-height) flex-col overflow-hidden outline-none",
              content.className,
              className
            )}
            {...props}
          >
            {/* The popup keeps the surface and its animation; the rows scroll
                in here, so the edge fade never touches the surface. */}
            <div
              ref={layerRef}
              className="highlight-scope list-stack min-h-0 flex-1 scroll-list overflow-x-hidden overflow-y-auto p-1 in-data-closed:overflow-hidden"
            >
              {children}
            </div>
          </MenuPrimitive.Popup>
        </Positioner>
      </MenuPrimitive.Portal>
    )
  }

  function Group({ className, ...props }: MenuPrimitive.Group.Props) {
    return (
      <MenuPrimitive.Group
        data-slot={`${slot}-group`}
        className={cn("list-stack", className)}
        {...props}
      />
    )
  }

  function Label({
    className,
    inset,
    ...props
  }: MenuPrimitive.GroupLabel.Props & { inset?: boolean }) {
    return (
      <MenuPrimitive.GroupLabel
        data-slot={`${slot}-label`}
        data-inset={inset}
        className={cn(
          "px-1.5 py-1 text-caption font-medium text-muted-foreground data-inset:ps-7",
          className
        )}
        {...props}
      />
    )
  }

  function Item({
    className,
    inset,
    variant = "default",
    ...props
  }: MenuPrimitive.Item.Props & {
    inset?: boolean
    variant?: "default" | "destructive"
  }) {
    return (
      <MenuPrimitive.Item
        data-slot={`${slot}-item`}
        data-inset={inset}
        data-variant={variant}
        className={cn(
          "group/menu-item relative flex cursor-pointer items-center gap-1.5 rounded-item px-1.5 row-fit text-body outline-hidden select-none focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:ps-7 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:text-destructive data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size) data-[variant=destructive]:*:[svg]:text-destructive",
          className
        )}
        {...props}
      />
    )
  }

  function Sub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
    return <MenuPrimitive.SubmenuRoot data-slot={`${slot}-sub`} {...props} />
  }

  function SubTrigger({
    className,
    inset,
    children,
    ...props
  }: MenuPrimitive.SubmenuTrigger.Props & { inset?: boolean }) {
    return (
      <MenuPrimitive.SubmenuTrigger
        data-slot={`${slot}-sub-trigger`}
        data-inset={inset}
        className={cn(
          "flex cursor-pointer items-center gap-1.5 rounded-item px-1.5 row-fit text-body outline-hidden select-none focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:ps-7 data-popup-open:bg-hover-fill data-popup-open:text-accent-foreground data-open:bg-hover-fill data-open:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
          className
        )}
        {...props}
      >
        {children}
        <ChevronRightIcon className="ms-auto rtl:rotate-180" />
      </MenuPrimitive.SubmenuTrigger>
    )
  }

  function SubContent({
    align = "start",
    alignOffset = -3,
    side = "right",
    sideOffset = 0,
    className,
    ...props
  }: MenuContentProps) {
    return (
      <Content
        data-slot={`${slot}-sub-content`}
        className={cn("w-auto min-w-24", subContentClassName, className)}
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        {...props}
      />
    )
  }

  // The check and radio marks sit at the end of the row.
  function CheckboxItem({
    className,
    children,
    checked,
    inset,
    ...props
  }: MenuPrimitive.CheckboxItem.Props & { inset?: boolean }) {
    return (
      <MenuPrimitive.CheckboxItem
        data-slot={`${slot}-checkbox-item`}
        data-inset={inset}
        className={cn(
          "relative flex cursor-pointer items-center gap-1.5 rounded-item row-fit ps-1.5 pe-8 text-body outline-hidden select-none focus:text-accent-foreground focus:**:text-accent-foreground data-inset:ps-7 data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
          className
        )}
        checked={checked}
        {...props}
      >
        <span
          className="pointer-events-none absolute inset-e-2 flex items-center justify-center"
          data-slot={`${slot}-checkbox-item-indicator`}
        >
          <MenuPrimitive.CheckboxItemIndicator>
            <CheckIcon />
          </MenuPrimitive.CheckboxItemIndicator>
        </span>
        {children}
      </MenuPrimitive.CheckboxItem>
    )
  }

  function RadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
    return (
      <MenuPrimitive.RadioGroup data-slot={`${slot}-radio-group`} {...props} />
    )
  }

  function RadioItem({
    className,
    children,
    inset,
    ...props
  }: MenuPrimitive.RadioItem.Props & { inset?: boolean }) {
    return (
      <MenuPrimitive.RadioItem
        data-slot={`${slot}-radio-item`}
        data-inset={inset}
        className={cn(
          "relative flex cursor-pointer items-center gap-1.5 rounded-item row-fit ps-1.5 pe-8 text-body outline-hidden select-none focus:text-accent-foreground focus:**:text-accent-foreground data-inset:ps-7 data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
          className
        )}
        {...props}
      >
        <span
          className="pointer-events-none absolute inset-e-2 flex items-center justify-center"
          data-slot={`${slot}-radio-item-indicator`}
        >
          <MenuPrimitive.RadioItemIndicator>
            <CheckIcon />
          </MenuPrimitive.RadioItemIndicator>
        </span>
        {children}
      </MenuPrimitive.RadioItem>
    )
  }

  function Separator({ className, ...props }: MenuPrimitive.Separator.Props) {
    return (
      <MenuPrimitive.Separator
        data-slot={`${slot}-separator`}
        className={cn("-mx-1 my-1 h-px bg-border", className)}
        {...props}
      />
    )
  }

  function Shortcut({ className, ...props }: React.ComponentProps<"span">) {
    return (
      <span
        data-slot={`${slot}-shortcut`}
        className={cn(
          "ms-auto text-caption tracking-shortcut text-muted-foreground group-focus/menu-item:text-accent-foreground",
          className
        )}
        {...props}
      />
    )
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
  }
}
