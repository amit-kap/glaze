"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu";
import { cn } from "../lib/utils.js";
import { usePopupMount } from "../lib/popup-scope.js";
import { popupLayer, popupSurface } from "../lib/popup-styles.js";
function NavigationMenuPositioner({ className, side = "bottom", sideOffset = 8, align = "start", alignOffset = 0, ...props }) {
    const { container, scope } = usePopupMount();
    return scope.wrap(_jsx(NavigationMenuPrimitive.Portal, { container: container, children: _jsx(NavigationMenuPrimitive.Positioner, { side: side, sideOffset: sideOffset, align: align, alignOffset: alignOffset, className: cn(`${popupLayer} h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-(--navigation-menu-duration) ease-enter data-instant:transition-none data-[side=bottom]:before:inset-x-0 data-[side=bottom]:before:-top-2.5`, className), ...props, children: _jsx(NavigationMenuPrimitive.Popup, { ...scope.props, className: cn(popupSurface, "xs:w-(--popup-width) relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) transition-[opacity,transform,width,height,scale,translate] duration-(--navigation-menu-duration) ease-enter outline-none data-ending-style:scale-90 data-ending-style:opacity-0 data-ending-style:duration-(--duration-base) data-starting-style:scale-90 data-starting-style:opacity-0"), children: _jsx(NavigationMenuPrimitive.Viewport, { className: "relative size-full overflow-hidden" }) }) }) }));
}
export { NavigationMenuPositioner };
