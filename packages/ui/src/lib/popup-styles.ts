// One recipe for everything that floats beside a trigger, so every popup has the
// same surface and opens and closes the same way. Plain class strings, like
// control-styles.ts: `cn` can still merge a consumer's override.

/** The panel itself: popover, select, combobox and menus. A tooltip has its own colours. */
export const popupSurface =
  "rounded-floating bg-popover text-popover-foreground shadow-floating ring-1 ring-foreground/10"

/** Opening: fade, a small zoom, and a slide away from the trigger. */
export const popupEnter =
  "origin-(--transform-origin) duration-(--duration-fade-fast) data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95"

/** Opening and closing. Closing is quicker than opening. */
export const popupMotion = `${popupEnter} data-closed:animate-out data-closed:duration-(--duration-exit-fast) data-closed:fade-out-0 data-closed:zoom-out-95`
