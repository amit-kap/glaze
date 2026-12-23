"use client"

import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu"
import { cn } from "@amit-kap/glaze/lib/utils"
import { usePopupMount } from "@amit-kap/glaze/lib/popup-scope"
import { popupLayer, popupSurface } from "@amit-kap/glaze/lib/popup-styles"

function NavigationMenuPositioner({
  className,
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = 0,
  ...props
}: NavigationMenuPrimitive.Positioner.Props) {
  const { container, scope } = usePopupMount()
  return scope.wrap(
    <NavigationMenuPrimitive.Portal container={container}>
      <NavigationMenuPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        className={cn(
          `${popupLayer} h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-(--navigation-menu-duration) ease-enter data-instant:transition-none data-[side=bottom]:before:inset-x-0 data-[side=bottom]:before:-top-2.5`,
          className
        )}
        {...props}
      >
        <NavigationMenuPrimitive.Popup
          {...scope.props}
          className={cn(
            popupSurface,
            "xs:w-(--popup-width) relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) transition-[opacity,transform,width,height,scale,translate] duration-(--navigation-menu-duration) ease-enter outline-none data-ending-style:scale-90 data-ending-style:opacity-0 data-ending-style:duration-(--duration-base) data-starting-style:scale-90 data-starting-style:opacity-0"
          )}
        >
          <NavigationMenuPrimitive.Viewport className="relative size-full overflow-hidden" />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  )
}

export { NavigationMenuPositioner }
