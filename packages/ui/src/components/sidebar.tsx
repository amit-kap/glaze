"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@amit-kap/glaze/lib/utils"

import { useHighlightLayer } from "@amit-kap/glaze/hooks/use-highlight-layer"
import { useIsMobile } from "@amit-kap/glaze/hooks/use-mobile"
import { Button } from "@amit-kap/glaze/components/button"
import { Input } from "@amit-kap/glaze/components/input"
import { Separator } from "@amit-kap/glaze/components/separator"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@amit-kap/glaze/components/drawer"
import { Skeleton } from "@amit-kap/glaze/components/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@amit-kap/glaze/components/tooltip"
import { PanelLeftIcon } from "lucide-react"

const SIDEBAR_COOKIE_NAME = "sidebar_state"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_MOBILE = "18rem"
// a control-sized button plus the group padding on both sides: 48px, 44px compact
const SIDEBAR_WIDTH_ICON = "calc(var(--control-md) + var(--space) * 4)"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"

// The rows that take the glide: not the current page (it keeps its own fill),
// not a disabled one, not an outline button (its own surface, so a second
// tint under it would double).
const SIDEBAR_HIGHLIGHT_ROWS =
  ":is([data-sidebar=menu-button],[data-sidebar=menu-sub-button]):not([data-active],[data-variant=outline],:disabled,[aria-disabled=true])"

// Header, content and footer are each one highlight scope, so the highlight
// glides across the groups inside one of them.
function useSidebarHighlight<T extends HTMLElement>(ref?: React.Ref<T>) {
  return useHighlightLayer<T>(ref, {
    follow: "hover",
    rows: SIDEBAR_HIGHLIGHT_ROWS,
  })
}

type SidebarContextProps = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  /** True when the sidebar lives inside a frame, not the window. */
  contained: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }

  return context
}

// A contained sidebar is "mobile" below the same width the window uses.
const CONTAINED_MOBILE_WIDTH = 768

function SidebarProvider({
  contained = false,
  containedBreakpoint = CONTAINED_MOBILE_WIDTH,
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * Lay the sidebar out inside its parent instead of the window: it takes the
   * parent's height, and turns into a drawer when the parent is narrow, not
   * the window. For previews, frames and embedded apps.
   */
  contained?: boolean
  /** The parent width, in px, below which a contained sidebar is a drawer. */
  containedBreakpoint?: number
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const viewportMobile = useIsMobile()
  const wrapperRef = React.useRef<HTMLDivElement>(null)
  const [narrow, setNarrow] = React.useState(false)
  React.useEffect(() => {
    const wrapper = wrapperRef.current
    if (!contained || !wrapper) return
    const observer = new ResizeObserver(([entry]) =>
      setNarrow(entry.contentRect.width < containedBreakpoint)
    )
    observer.observe(wrapper)
    return () => observer.disconnect()
  }, [contained, containedBreakpoint])
  const isMobile = contained ? narrow : viewportMobile
  const [openMobile, setOpenMobile] = React.useState(false)

  // This is the internal state of the sidebar.
  // We use openProp and setOpenProp for control from outside the component.
  const [_open, _setOpen] = React.useState(defaultOpen)
  const open = openProp ?? _open
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value
      if (setOpenProp) {
        setOpenProp(openState)
      } else {
        _setOpen(openState)
      }

      // This sets the cookie to keep the sidebar state.
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
    },
    [setOpenProp, open]
  )

  // Helper to toggle the sidebar.
  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open)
  }, [isMobile, setOpen, setOpenMobile])

  // Adds a keyboard shortcut to toggle the sidebar.
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === SIDEBAR_KEYBOARD_SHORTCUT &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault()
        toggleSidebar()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [toggleSidebar])

  // We add a state so that we can do data-state="expanded" or "collapsed".
  // This makes it easier to style the sidebar with Tailwind classes.
  const state = open ? "expanded" : "collapsed"

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      contained,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [
      state,
      open,
      setOpen,
      isMobile,
      contained,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    ]
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        ref={wrapperRef}
        data-slot="sidebar-wrapper"
        style={
          {
            "--sidebar-width": SIDEBAR_WIDTH,
            "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
            ...style,
          } as React.CSSProperties
        }
        className={cn(
          "group/sidebar-wrapper flex w-full has-data-[variant=inset]:bg-sidebar",
          contained ? "relative h-full min-h-0 overflow-hidden" : "min-h-svh",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  )
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  children,
  dir,
  ...props
}: React.ComponentProps<"div"> & {
  side?: "left" | "right"
  variant?: "sidebar" | "floating" | "inset"
  collapsible?: "offcanvas" | "icon" | "none"
}) {
  const { isMobile, contained, state, openMobile, setOpenMobile } = useSidebar()
  const containedDialog = isMobile && contained && openMobile
  const panelRef = React.useRef<HTMLDivElement>(null)
  const restoreFocusRef = React.useRef<HTMLElement | null>(null)

  // The contained drawer is drawn in place, not by Base UI Dialog, so it
  // carries dialog semantics itself: focus moves in, stays inside, closes on
  // Escape and returns to what opened it.
  React.useEffect(() => {
    if (!containedDialog) return
    const panel = panelRef.current
    if (!panel) return
    restoreFocusRef.current = document.activeElement as HTMLElement | null
    const focusable = () =>
      Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.getClientRects().length > 0)
    const first = focusable()[0]
    ;(first ?? panel).focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return
      if (event.key === "Escape") {
        event.preventDefault()
        setOpenMobile(false)
      } else if (event.key === "Tab") {
        const list = focusable()
        if (!list.length) {
          event.preventDefault()
          panel.focus()
          return
        }
        const firstEl = list[0]
        const lastEl = list[list.length - 1]
        const active = document.activeElement
        if (event.shiftKey && (active === firstEl || active === panel)) {
          event.preventDefault()
          lastEl.focus()
        } else if (!event.shiftKey && active === lastEl) {
          event.preventDefault()
          firstEl.focus()
        }
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      restoreFocusRef.current?.focus?.()
    }
  }, [containedDialog, setOpenMobile])

  if (collapsible === "none") {
    return (
      <div
        data-slot="sidebar"
        className={cn(
          "flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }

  // Inside a frame a Drawer would escape to the window, so the drawer is drawn
  // over the frame itself.
  if (isMobile && contained) {
    if (!openMobile) return null
    return (
      <div
        data-slot="sidebar"
        data-mobile="true"
        className="absolute inset-0 z-fixed flex"
      >
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Sidebar"
          tabIndex={-1}
          data-sidebar="sidebar"
          className={cn(
            "flex h-full w-(--sidebar-width-mobile) max-w-[85%] flex-col bg-sidebar text-sidebar-foreground shadow-modal",
            className
          )}
          style={
            {
              "--sidebar-width-mobile": SIDEBAR_WIDTH_MOBILE,
            } as React.CSSProperties
          }
        >
          {children}
        </div>
        <button
          type="button"
          aria-label="Close sidebar"
          className="flex-1 bg-foreground/30"
          onClick={() => setOpenMobile(false)}
        />
      </div>
    )
  }

  if (isMobile) {
    return (
      <Drawer
        open={openMobile}
        onOpenChange={setOpenMobile}
        swipeDirection={side}
        {...props}
      >
        <DrawerContent
          dir={dir}
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          className="w-(--sidebar-width) bg-sidebar text-sidebar-foreground [--drawer-bleed-background:var(--sidebar)]"
          style={
            {
              "--sidebar-width": SIDEBAR_WIDTH_MOBILE,
            } as React.CSSProperties
          }
        >
          <DrawerHeader className="sr-only">
            <DrawerTitle>Sidebar</DrawerTitle>
            <DrawerDescription>Displays the mobile sidebar.</DrawerDescription>
          </DrawerHeader>
          <div className="flex h-full w-full flex-col">{children}</div>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <div
      className={cn(
        "group peer text-sidebar-foreground",
        contained ? "block" : "hidden md:block"
      )}
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      {/* This is what handles the sidebar gap on desktop */}
      <div
        data-slot="sidebar-gap"
        className={cn(
          "relative w-(--sidebar-width) bg-transparent transition-[width] duration-(--duration-moderate) ease-linear group-data-[state=collapsed]:duration-(--duration-close-moderate)",
          "group-data-[collapsible=offcanvas]:w-0",
          "group-data-[side=right]:rotate-180",
          variant === "floating" || variant === "inset"
            ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
        )}
      />
      <div
        data-slot="sidebar-container"
        data-side={side}
        className={cn(
          contained
            ? "absolute inset-y-0 z-raised flex h-full"
            : "fixed inset-y-0 z-raised hidden h-svh md:flex",
          "w-(--sidebar-width) transition-[left,right,width] duration-(--duration-moderate) ease-linear group-data-[state=collapsed]:duration-(--duration-close-moderate) data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]",
          // Adjust the padding for floating and inset variants.
          variant === "floating" || variant === "inset"
            ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l",
          className
        )}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className="flex size-full flex-col bg-sidebar pt-(--safe-top) pb-(--safe-bottom) group-data-[side=left]:pl-(--safe-left) group-data-[side=right]:pr-(--safe-right) group-data-[variant=floating]:rounded-control group-data-[variant=floating]:shadow-raised group-data-[variant=floating]:ring-1 group-data-[variant=floating]:ring-sidebar-border"
        >
          {children}
        </div>
      </div>
    </div>
  )
}

function SidebarTrigger({
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { toggleSidebar } = useSidebar()

  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon"
      className={cn(className)}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <PanelLeftIcon />
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  )
}

function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar()

  return (
    <button
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Toggle Sidebar"
      className={cn(
        "absolute inset-y-0 z-sticky hidden w-4 transition duration-(--duration-moderate) ease-linear group-data-[side=left]:-right-4 group-data-[side=right]:left-0 group-data-[state=collapsed]:duration-(--duration-close-moderate) after:absolute after:inset-y-0 after:inset-s-1/2 after:w-0.5 hover:after:bg-sidebar-border sm:flex ltr:-translate-x-1/2 rtl:-translate-x-1/2",
        "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
        "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full hover:group-data-[collapsible=offcanvas]:bg-sidebar",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2",
        "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
        className
      )}
      {...props}
    />
  )
}

function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "relative flex w-full flex-1 flex-col bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ms-0 md:peer-data-[variant=inset]:rounded-container md:peer-data-[variant=inset]:shadow-raised md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ms-2",
        className
      )}
      {...props}
    />
  )
}

function SidebarInput({
  className,
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      className={cn("w-full bg-background shadow-none", className)}
      {...props}
    />
  )
}

function SidebarHeader({
  className,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  const layerRef = useSidebarHighlight(ref)
  return (
    <div
      ref={layerRef}
      data-slot="sidebar-header"
      data-sidebar="header"
      data-sidebar-scope=""
      className={cn("highlight-scope flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarFooter({
  className,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  const layerRef = useSidebarHighlight(ref)
  return (
    <div
      ref={layerRef}
      data-slot="sidebar-footer"
      data-sidebar="footer"
      data-sidebar-scope=""
      className={cn("highlight-scope flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("mx-2 w-auto bg-sidebar-border", className)}
      {...props}
    />
  )
}

function SidebarContent({
  className,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  const layerRef = useSidebarHighlight(ref)
  return (
    <div
      ref={layerRef}
      data-slot="sidebar-content"
      data-sidebar="content"
      data-sidebar-scope=""
      className={cn(
        "highlight-scope flex min-h-0 flex-1 scroll-list flex-col gap-0 overflow-auto group-data-[collapsible=icon]:overflow-hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col p-2", className)}
      {...props}
    />
  )
}

function SidebarGroupLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div"> & React.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex h-control-md shrink-0 items-center rounded-item px-2 text-caption font-medium text-muted-foreground outline-hidden transition-[margin,opacity] duration-(--duration-moderate) ease-linear group-data-[collapsible=icon]:-mt-control-md group-data-[collapsible=icon]:opacity-0 group-data-[state=collapsed]:duration-(--duration-close-moderate) focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-sidebar-ring focus-visible:outline-solid [&>svg]:size-(--icon-size) [&>svg]:shrink-0",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "sidebar-group-label",
      sidebar: "group-label",
    },
  })
}

function SidebarGroupAction({
  className,
  render,
  ...props
}: useRender.ComponentProps<"button"> & React.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          "absolute inset-e-3 top-[calc(var(--space)*2+(var(--control-md)-1.25rem)/2)] flex aspect-square w-5 items-center justify-center rounded-item p-0 text-sidebar-foreground outline-hidden transition-transform group-data-[collapsible=icon]:hidden after:absolute after:-inset-2 hover:bg-hover-fill hover:text-sidebar-accent-foreground focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-sidebar-ring focus-visible:outline-solid md:after:hidden [&>svg]:size-(--icon-size) [&>svg]:shrink-0",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "sidebar-group-action",
      sidebar: "group-action",
    },
  })
}

function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full text-body", className)}
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("flex w-full min-w-0 flex-col gap-0", className)}
      {...props}
    />
  )
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  )
}

const sidebarMenuButtonVariants = cva(
  "peer/menu-button group/menu-button flex w-full items-center gap-2 overflow-hidden rounded-item p-2 text-start text-body outline-hidden transition-[width,height,padding] duration-(--duration-moderate) group-has-data-[sidebar=menu-action]/menu-item:pe-8 group-data-[collapsible=icon]:size-control-md! group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:has-[>svg:first-child]:ps-[calc((var(--control-md)-var(--icon-size))/2)]! group-data-[collapsible=icon]:[&>:first-child:not(svg,:last-child)]:ms-[calc((var(--control-md)---spacing(8))/2)] group-data-[state=collapsed]:duration-(--duration-close-moderate) hover:text-sidebar-accent-foreground not-in-data-sidebar-scope:hover:bg-hover-fill focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-sidebar-ring focus-visible:outline-solid active:text-sidebar-accent-foreground not-in-data-sidebar-scope:active:bg-hover-fill disabled:pointer-events-none disabled:opacity-disabled aria-disabled:pointer-events-none aria-disabled:opacity-disabled data-open:hover:text-sidebar-accent-foreground not-in-data-sidebar-scope:data-open:hover:bg-hover-fill data-active:bg-selected-fill data-active:font-medium data-active:text-sidebar-accent-foreground data-active:hover:bg-selected-fill data-active:active:bg-selected-fill [&_svg]:size-(--icon-size) [&_svg]:shrink-0 [&>:first-child:not(:last-child)]:shrink-0 [&>span:last-child]:truncate [&>span:last-child]:transition-opacity [&>span:last-child]:duration-(--duration-moderate) group-data-[collapsible=icon]:[&>span:last-child:not(:first-child)]:opacity-0 group-data-[state=collapsed]:[&>span:last-child]:duration-(--duration-close-moderate)",
  {
    variants: {
      variant: {
        default: "hover:text-sidebar-accent-foreground",
        outline:
          "bg-background ring-1 ring-sidebar-border hover:tint-hover hover:text-sidebar-accent-foreground hover:ring-sidebar-accent",
      },
      size: {
        default: "h-control-md text-body",
        sm: "h-row-lg text-caption",
        lg: "h-[calc(var(--control-lg)+var(--space)*2)] text-body",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function SidebarMenuButton({
  render,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  ...props
}: useRender.ComponentProps<"button"> &
  React.ComponentProps<"button"> & {
    isActive?: boolean
    tooltip?: string | React.ComponentProps<typeof TooltipContent>
  } & VariantProps<typeof sidebarMenuButtonVariants>) {
  const { isMobile, state } = useSidebar()
  const comp = useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(sidebarMenuButtonVariants({ variant, size }), className),
      },
      props
    ),
    render: !tooltip ? render : <TooltipTrigger render={render} />,
    state: {
      slot: "sidebar-menu-button",
      sidebar: "menu-button",
      size,
      variant,
      active: isActive,
    },
  })

  if (!tooltip) {
    return comp
  }

  if (typeof tooltip === "string") {
    tooltip = {
      children: tooltip,
    }
  }

  return (
    <Tooltip>
      {comp}
      <TooltipContent
        side="right"
        align="center"
        hidden={state !== "collapsed" || isMobile}
        {...tooltip}
      />
    </Tooltip>
  )
}

function SidebarMenuAction({
  className,
  render,
  showOnHover = false,
  ...props
}: useRender.ComponentProps<"button"> &
  React.ComponentProps<"button"> & {
    showOnHover?: boolean
  }) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          "absolute inset-e-1 top-[calc((var(--control-md)-1.25rem)/2)] flex aspect-square w-5 items-center justify-center rounded-item p-0 text-sidebar-foreground outline-hidden transition-transform group-data-[collapsible=icon]:hidden peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-[calc((var(--control-md)-1.25rem)/2)] peer-data-[size=lg]/menu-button:top-[calc((var(--control-lg)-1.25rem)/2)] peer-data-[size=sm]/menu-button:top-[calc((var(--row-lg)-1.25rem)/2)] after:absolute after:-inset-2 hover:bg-hover-fill hover:text-sidebar-accent-foreground focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-sidebar-ring focus-visible:outline-solid md:after:hidden [&>svg]:size-(--icon-size) [&>svg]:shrink-0",
          showOnHover &&
            "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 peer-data-active/menu-button:text-sidebar-accent-foreground aria-expanded:opacity-100 md:opacity-0",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "sidebar-menu-action",
      sidebar: "menu-action",
    },
  })
}

function SidebarMenuBadge({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "pointer-events-none absolute inset-e-1 flex h-5 min-w-5 items-center justify-center rounded-item px-1 text-caption font-medium text-sidebar-foreground tabular-nums select-none group-data-[collapsible=icon]:hidden peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-[calc((var(--control-md)-1.25rem)/2)] peer-data-[size=lg]/menu-button:top-[calc((var(--control-lg)-1.25rem)/2)] peer-data-[size=sm]/menu-button:top-[calc((var(--row-lg)-1.25rem)/2)] peer-data-active/menu-button:text-sidebar-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & {
  showIcon?: boolean
}) {
  // Random width between 50 to 90%.
  const [width] = React.useState(() => {
    return `${Math.floor(Math.random() * 40) + 50}%`
  })

  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn(
        "flex h-control-md items-center gap-2 rounded-item px-2",
        className
      )}
      {...props}
    >
      {showIcon && (
        <Skeleton
          className="size-4 rounded-item"
          data-sidebar="menu-skeleton-icon"
        />
      )}
      <Skeleton
        className="h-4 max-w-(--skeleton-width) flex-1"
        data-sidebar="menu-skeleton-text"
        style={
          {
            "--skeleton-width": width,
          } as React.CSSProperties
        }
      />
    </div>
  )
}

function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "mx-3.5 flex min-w-0 flex-col gap-1 border-s border-sidebar-border px-2.5 py-0.5 group-data-[collapsible=icon]:hidden ltr:translate-x-px rtl:-translate-x-px",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuSubItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  )
}

function SidebarMenuSubButton({
  render,
  size = "md",
  isActive = false,
  className,
  ...props
}: useRender.ComponentProps<"a"> &
  React.ComponentProps<"a"> & {
    size?: "sm" | "md"
    isActive?: boolean
  }) {
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn(
          "flex h-row-lg min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-item px-2 text-sidebar-foreground outline-hidden group-data-[collapsible=icon]:hidden hover:text-sidebar-accent-foreground not-in-data-sidebar-scope:hover:bg-hover-fill focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-sidebar-ring focus-visible:outline-solid active:text-sidebar-accent-foreground not-in-data-sidebar-scope:active:bg-hover-fill disabled:pointer-events-none disabled:opacity-disabled aria-disabled:pointer-events-none aria-disabled:opacity-disabled data-[size=md]:text-body data-[size=sm]:text-caption data-active:bg-selected-fill data-active:text-sidebar-accent-foreground data-active:hover:bg-selected-fill data-active:active:bg-selected-fill [&>span:last-child]:truncate [&>svg]:size-(--icon-size) [&>svg]:shrink-0 [&>svg]:text-sidebar-accent-foreground",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "sidebar-menu-sub-button",
      sidebar: "menu-sub-button",
      size,
      active: isActive,
    },
  })
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}
