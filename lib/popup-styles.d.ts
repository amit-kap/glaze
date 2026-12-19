/** The panel itself: popover, select, combobox and menus. A tooltip has its own colours. */
export declare const popupSurface = "rounded-floating bg-popover text-popover-foreground shadow-floating ring-1 ring-foreground/10";
/** Opening: fade, a small zoom, and a slide away from the trigger. */
export declare const popupEnter = "origin-(--transform-origin) duration-(--duration-fade-fast) data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95";
/** Opening and closing. Closing is quicker than opening. */
export declare const popupMotion = "origin-(--transform-origin) duration-(--duration-fade-fast) data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:duration-(--duration-exit-fast) data-closed:fade-out-0 data-closed:zoom-out-95";
/** Every positioner: sits above the page's own layers and isolates its stacking. */
export declare const popupLayer = "isolate z-overlay";
/** Dialog and AlertDialog backdrop: fades in slower than a menu, out faster. */
export declare const dialogBackdrop = "fixed inset-0 isolate z-overlay bg-overlay duration-(--duration-fade-moderate) supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:duration-(--duration-exit-moderate) data-closed:fade-out-0";
/** The dialog pair's own open and close motion, shared by Dialog and AlertDialog. */
export declare const dialogPopupMotion = "duration-(--duration-fade-moderate) outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:duration-(--duration-exit-moderate) data-closed:fade-out-0 data-closed:zoom-out-95";
