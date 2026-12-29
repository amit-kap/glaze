"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva } from "class-variance-authority";
import { cn } from "../lib/utils.js";
import { useHighlightLayer } from "../hooks/use-highlight-layer.js";
import { useIsMobile } from "../hooks/use-mobile.js";
import { useSidebarCookie, useSidebarShortcut, } from "../hooks/use-sidebar.js";
import { Button } from "./button.js";
import { Input } from "./input.js";
import { Separator } from "./separator.js";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, } from "./drawer.js";
import { Skeleton } from "./skeleton.js";
import { Tooltip, TooltipContent, TooltipTrigger, } from "./tooltip.js";
import { PanelLeftIcon } from "lucide-react";
const SIDEBAR_COOKIE_NAME = "sidebar_state";
const SIDEBAR_KEYBOARD_SHORTCUT = "b";
// The rows that take the glide: not the current page (it keeps its own fill),
// not a disabled one, not an outline button (its own surface, so a second
// tint under it would double).
const SIDEBAR_HIGHLIGHT_ROWS = ":is([data-sidebar=menu-button],[data-sidebar=menu-sub-button]):not([data-active],[data-variant=outline],:disabled,[aria-disabled=true])";
// Header, content and footer are each one highlight scope, so the highlight
// glides across the groups inside one of them.
function useSidebarHighlight(ref) {
    return useHighlightLayer(ref, {
        follow: "hover",
        rows: SIDEBAR_HIGHLIGHT_ROWS,
    });
}
const SidebarContext = React.createContext(null);
function useSidebar() {
    const context = React.useContext(SidebarContext);
    if (!context) {
        throw new Error("useSidebar must be used within a SidebarProvider.");
    }
    return context;
}
// A contained sidebar is "mobile" below the same width the window uses.
const CONTAINED_MOBILE_WIDTH = 768;
function SidebarProvider({ contained = false, containedBreakpoint = CONTAINED_MOBILE_WIDTH, defaultOpen = true, open: openProp, onOpenChange: setOpenProp, cookieName = SIDEBAR_COOKIE_NAME, shortcut = SIDEBAR_KEYBOARD_SHORTCUT, className, style, children, ...props }) {
    const viewportMobile = useIsMobile();
    const wrapperRef = React.useRef(null);
    const [narrow, setNarrow] = React.useState(false);
    React.useEffect(() => {
        const wrapper = wrapperRef.current;
        if (!contained || !wrapper)
            return;
        const observer = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < containedBreakpoint));
        observer.observe(wrapper);
        return () => observer.disconnect();
    }, [contained, containedBreakpoint]);
    const isMobile = contained ? narrow : viewportMobile;
    const [openMobile, setOpenMobile] = React.useState(false);
    // This is the internal state of the sidebar.
    // We use openProp and setOpenProp for control from outside the component.
    const [_open, _setOpen] = React.useState(defaultOpen);
    const open = openProp ?? _open;
    const persist = useSidebarCookie(cookieName);
    const setOpen = React.useCallback((value) => {
        const openState = typeof value === "function" ? value(open) : value;
        if (setOpenProp) {
            setOpenProp(openState);
        }
        else {
            _setOpen(openState);
        }
        persist(openState);
    }, [setOpenProp, open, persist]);
    // Helper to toggle the sidebar.
    const toggleSidebar = React.useCallback(() => {
        return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open);
    }, [isMobile, setOpen, setOpenMobile]);
    useSidebarShortcut(shortcut, toggleSidebar);
    // We add a state so that we can do data-state="expanded" or "collapsed".
    // This makes it easier to style the sidebar with Tailwind classes.
    const state = open ? "expanded" : "collapsed";
    const contextValue = React.useMemo(() => ({
        state,
        open,
        setOpen,
        isMobile,
        contained,
        openMobile,
        setOpenMobile,
        toggleSidebar,
    }), [
        state,
        open,
        setOpen,
        isMobile,
        contained,
        openMobile,
        setOpenMobile,
        toggleSidebar,
    ]);
    return (_jsx(SidebarContext.Provider, { value: contextValue, children: _jsx("div", { ref: wrapperRef, "data-slot": "sidebar-wrapper", style: style, className: cn("group/sidebar-wrapper flex w-full has-data-[variant=inset]:bg-sidebar", contained ? "relative h-full min-h-0 overflow-hidden" : "min-h-svh", className), ...props, children: children }) }));
}
function Sidebar({ side = "left", variant = "sidebar", collapsible = "offcanvas", className, children, dir, ...props }) {
    const { isMobile, contained, state, openMobile, setOpenMobile } = useSidebar();
    const containedDialog = isMobile && contained && openMobile;
    const panelRef = React.useRef(null);
    const restoreFocusRef = React.useRef(null);
    // The contained drawer is drawn in place, not by Base UI Dialog, so it
    // carries dialog semantics itself: focus moves in, stays inside, closes on
    // Escape and returns to what opened it.
    React.useEffect(() => {
        if (!containedDialog)
            return;
        const panel = panelRef.current;
        if (!panel)
            return;
        restoreFocusRef.current = document.activeElement;
        const focusable = () => Array.from(panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((el) => el.getClientRects().length > 0);
        const first = focusable()[0];
        (first ?? panel).focus();
        const onKeyDown = (event) => {
            if (event.defaultPrevented)
                return;
            if (event.key === "Escape") {
                event.preventDefault();
                setOpenMobile(false);
            }
            else if (event.key === "Tab") {
                const list = focusable();
                if (!list.length) {
                    event.preventDefault();
                    panel.focus();
                    return;
                }
                const firstEl = list[0];
                const lastEl = list[list.length - 1];
                const active = document.activeElement;
                if (event.shiftKey && (active === firstEl || active === panel)) {
                    event.preventDefault();
                    lastEl.focus();
                }
                else if (!event.shiftKey && active === lastEl) {
                    event.preventDefault();
                    firstEl.focus();
                }
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            restoreFocusRef.current?.focus?.();
        };
    }, [containedDialog, setOpenMobile]);
    if (collapsible === "none") {
        return (_jsx("div", { "data-slot": "sidebar", className: cn("flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground", className), ...props, children: children }));
    }
    // Inside a frame a Drawer would escape to the window, so the drawer is drawn
    // over the frame itself.
    if (isMobile && contained) {
        if (!openMobile)
            return null;
        return (_jsxs("div", { "data-slot": "sidebar", "data-mobile": "true", className: "absolute inset-0 z-fixed flex", children: [_jsx("div", { ref: panelRef, role: "dialog", "aria-modal": "true", "aria-label": "Sidebar", tabIndex: -1, "data-sidebar": "sidebar", className: cn("flex h-full w-(--sidebar-width-mobile) max-w-[85%] flex-col bg-sidebar text-sidebar-foreground shadow-modal", className), children: children }), _jsx("button", { type: "button", "aria-label": "Close sidebar", className: "flex-1 bg-foreground/30", onClick: () => setOpenMobile(false) })] }));
    }
    if (isMobile) {
        return (_jsx(Drawer, { open: openMobile, onOpenChange: setOpenMobile, swipeDirection: side, ...props, children: _jsxs(DrawerContent, { dir: dir, "data-sidebar": "sidebar", "data-slot": "sidebar", "data-mobile": "true", className: "w-(--sidebar-width-mobile) bg-sidebar text-sidebar-foreground [--drawer-bleed-background:var(--sidebar)]", children: [_jsxs(DrawerHeader, { className: "sr-only", children: [_jsx(DrawerTitle, { children: "Sidebar" }), _jsx(DrawerDescription, { children: "Displays the mobile sidebar." })] }), _jsx("div", { className: "flex h-full w-full flex-col", children: children })] }) }));
    }
    return (_jsxs("div", { className: cn("group peer text-sidebar-foreground", contained ? "block" : "hidden md:block"), "data-state": state, "data-collapsible": state === "collapsed" ? collapsible : "", "data-variant": variant, "data-side": side, "data-slot": "sidebar", children: [_jsx("div", { "data-slot": "sidebar-gap", className: cn("relative w-(--sidebar-width) bg-transparent transition-[width] duration-(--duration-moderate) ease-linear group-data-[state=collapsed]:duration-(--duration-close-moderate)", "group-data-[collapsible=offcanvas]:w-0", "group-data-[side=right]:rotate-180", variant === "floating" || variant === "inset"
                    ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
                    : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)") }), _jsx("div", { "data-slot": "sidebar-container", "data-side": side, className: cn(contained
                    ? "absolute inset-y-0 z-raised flex h-full"
                    : "fixed inset-y-0 z-raised hidden h-svh md:flex", "w-(--sidebar-width) transition-[left,right,width] duration-(--duration-moderate) ease-linear group-data-[state=collapsed]:duration-(--duration-close-moderate) data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]", 
                // Adjust the padding for floating and inset variants.
                variant === "floating" || variant === "inset"
                    ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
                    : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l", className), ...props, children: _jsx("div", { "data-sidebar": "sidebar", "data-slot": "sidebar-inner", className: "flex size-full flex-col bg-sidebar pt-(--safe-top) pb-(--safe-bottom) group-data-[side=left]:pl-(--safe-left) group-data-[side=right]:pr-(--safe-right) group-data-[variant=floating]:rounded-control group-data-[variant=floating]:shadow-raised group-data-[variant=floating]:ring-1 group-data-[variant=floating]:ring-sidebar-border", children: children }) })] }));
}
function SidebarTrigger({ className, onClick, ...props }) {
    const { toggleSidebar } = useSidebar();
    return (_jsxs(Button, { "data-sidebar": "trigger", "data-slot": "sidebar-trigger", variant: "ghost", size: "icon", className: cn(className), onClick: (event) => {
            onClick?.(event);
            toggleSidebar();
        }, ...props, children: [_jsx(PanelLeftIcon, {}), _jsx("span", { className: "sr-only", children: "Toggle Sidebar" })] }));
}
function SidebarRail({ className, ...props }) {
    const { toggleSidebar } = useSidebar();
    return (_jsx("button", { "data-sidebar": "rail", "data-slot": "sidebar-rail", "aria-label": "Toggle Sidebar", tabIndex: -1, onClick: toggleSidebar, title: "Toggle Sidebar", className: cn("absolute inset-y-0 z-sticky hidden w-4 transition duration-(--duration-moderate) ease-linear group-data-[side=left]:-right-4 group-data-[side=right]:left-0 group-data-[state=collapsed]:duration-(--duration-close-moderate) after:absolute after:inset-y-0 after:inset-s-1/2 after:w-0.5 hover:after:bg-sidebar-border sm:flex ltr:-translate-x-1/2 rtl:-translate-x-1/2", "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize", "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize", "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full hover:group-data-[collapsible=offcanvas]:bg-sidebar", "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2", "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2", className), ...props }));
}
function SidebarInset({ className, ...props }) {
    return (_jsx("main", { "data-slot": "sidebar-inset", className: cn("relative flex w-full flex-1 flex-col bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ms-0 md:peer-data-[variant=inset]:rounded-container md:peer-data-[variant=inset]:shadow-raised md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ms-2", className), ...props }));
}
function SidebarInput({ className, ...props }) {
    return (_jsx(Input, { "data-slot": "sidebar-input", "data-sidebar": "input", className: cn("w-full bg-background shadow-none", className), ...props }));
}
function SidebarHeader({ className, ref, ...props }) {
    const layerRef = useSidebarHighlight(ref);
    return (_jsx("div", { ref: layerRef, "data-slot": "sidebar-header", "data-sidebar": "header", "data-sidebar-scope": "", className: cn("highlight-scope flex flex-col gap-2 p-2", className), ...props }));
}
function SidebarFooter({ className, ref, ...props }) {
    const layerRef = useSidebarHighlight(ref);
    return (_jsx("div", { ref: layerRef, "data-slot": "sidebar-footer", "data-sidebar": "footer", "data-sidebar-scope": "", className: cn("highlight-scope flex flex-col gap-2 p-2", className), ...props }));
}
function SidebarSeparator({ className, ...props }) {
    return (_jsx(Separator, { "data-slot": "sidebar-separator", "data-sidebar": "separator", className: cn("mx-2 bg-sidebar-border data-horizontal:w-auto", className), ...props }));
}
function SidebarContent({ className, ref, ...props }) {
    const layerRef = useSidebarHighlight(ref);
    return (_jsx("div", { ref: layerRef, "data-slot": "sidebar-content", "data-sidebar": "content", "data-sidebar-scope": "", className: cn("highlight-scope flex min-h-0 flex-1 scroll-list flex-col gap-0 overflow-auto group-data-[collapsible=icon]:overflow-hidden", className), ...props }));
}
function SidebarGroup({ className, ...props }) {
    return (_jsx("div", { "data-slot": "sidebar-group", "data-sidebar": "group", className: cn("relative flex w-full min-w-0 flex-col p-2", className), ...props }));
}
function SidebarGroupLabel({ className, render, ...props }) {
    return useRender({
        defaultTagName: "div",
        props: mergeProps({
            className: cn("flex h-control-md shrink-0 items-center rounded-item px-2 text-caption font-medium text-muted-foreground outline-hidden transition-[margin,opacity] duration-(--duration-moderate) ease-linear group-data-[collapsible=icon]:-mt-control-md group-data-[collapsible=icon]:opacity-0 group-data-[state=collapsed]:duration-(--duration-close-moderate) focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-sidebar-ring focus-visible:outline-solid [&>svg]:size-(--icon-size) [&>svg]:shrink-0", className),
        }, props),
        render,
        state: {
            slot: "sidebar-group-label",
            sidebar: "group-label",
        },
    });
}
function SidebarGroupAction({ className, render, ...props }) {
    return useRender({
        defaultTagName: "button",
        props: mergeProps({
            className: cn("absolute inset-e-3 top-[calc(var(--space)*2+(var(--control-md)-1.25rem)/2)] flex aspect-square w-5 items-center justify-center rounded-item p-0 text-sidebar-foreground outline-hidden transition-transform group-data-[collapsible=icon]:hidden after:absolute after:-inset-2 hover:bg-hover-fill hover:text-sidebar-accent-foreground focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-sidebar-ring focus-visible:outline-solid md:after:hidden [&>svg]:size-(--icon-size) [&>svg]:shrink-0", className),
        }, props),
        render,
        state: {
            slot: "sidebar-group-action",
            sidebar: "group-action",
        },
    });
}
function SidebarGroupContent({ className, ...props }) {
    return (_jsx("div", { "data-slot": "sidebar-group-content", "data-sidebar": "group-content", className: cn("w-full text-body", className), ...props }));
}
function SidebarMenu({ className, ...props }) {
    return (_jsx("ul", { "data-slot": "sidebar-menu", "data-sidebar": "menu", className: cn("flex w-full min-w-0 flex-col gap-0", className), ...props }));
}
function SidebarMenuItem({ className, ...props }) {
    return (_jsx("li", { "data-slot": "sidebar-menu-item", "data-sidebar": "menu-item", className: cn("group/menu-item relative", className), ...props }));
}
const sidebarMenuButtonVariants = cva("peer/menu-button group/menu-button flex w-full items-center gap-2 overflow-hidden rounded-item p-2 text-start text-body outline-hidden transition-[width,height,padding] duration-(--duration-moderate) group-has-data-[sidebar=menu-action]/menu-item:pe-8 group-data-[collapsible=icon]:size-control-md! group-data-[collapsible=icon]:p-0! group-data-[state=collapsed]:duration-(--duration-close-moderate) hover:text-sidebar-accent-foreground not-in-data-sidebar-scope:hover:bg-hover-fill focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-sidebar-ring focus-visible:outline-solid active:text-sidebar-accent-foreground not-in-data-sidebar-scope:active:bg-hover-fill disabled:pointer-events-none disabled:opacity-disabled group-data-[collapsible=icon]:has-[>svg:first-child]:ps-[calc((var(--control-md)-var(--icon-size))/2)]! aria-disabled:pointer-events-none aria-disabled:opacity-disabled data-open:hover:text-sidebar-accent-foreground not-in-data-sidebar-scope:data-open:hover:bg-hover-fill data-active:bg-selected-fill data-active:font-medium data-active:text-sidebar-accent-foreground data-active:hover:bg-selected-fill data-active:active:bg-selected-fill [&_svg]:size-(--icon-size) [&_svg]:shrink-0 [&>:first-child:not(:last-child)]:shrink-0 group-data-[collapsible=icon]:[&>:first-child:not(svg,:last-child)]:ms-[calc((var(--control-md)---spacing(8))/2)] [&>span:last-child]:truncate [&>span:last-child]:transition-opacity [&>span:last-child]:duration-(--duration-moderate) group-data-[state=collapsed]:[&>span:last-child]:duration-(--duration-close-moderate) group-data-[collapsible=icon]:[&>span:last-child:not(:first-child)]:opacity-0", {
    variants: {
        variant: {
            default: "hover:text-sidebar-accent-foreground",
            outline: "bg-background ring-1 ring-sidebar-border hover:tint-hover hover:text-sidebar-accent-foreground hover:ring-sidebar-accent",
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
});
function SidebarMenuButton({ render, isActive = false, variant = "default", size = "default", tooltip, className, ...props }) {
    const { isMobile, state } = useSidebar();
    const comp = useRender({
        defaultTagName: "button",
        props: mergeProps({
            className: cn(sidebarMenuButtonVariants({ variant, size }), className),
        }, props),
        render: !tooltip ? render : _jsx(TooltipTrigger, { render: render }),
        state: {
            slot: "sidebar-menu-button",
            sidebar: "menu-button",
            size,
            variant,
            active: isActive,
        },
    });
    if (!tooltip) {
        return comp;
    }
    if (typeof tooltip === "string") {
        tooltip = {
            children: tooltip,
        };
    }
    return (_jsxs(Tooltip, { children: [comp, _jsx(TooltipContent, { side: "right", align: "center", hidden: state !== "collapsed" || isMobile, ...tooltip })] }));
}
function SidebarMenuAction({ className, render, showOnHover = false, ...props }) {
    return useRender({
        defaultTagName: "button",
        props: mergeProps({
            className: cn("absolute inset-e-1 top-[calc((var(--control-md)-1.25rem)/2)] flex aspect-square w-5 items-center justify-center rounded-item p-0 text-sidebar-foreground outline-hidden transition-transform group-data-[collapsible=icon]:hidden peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-[calc((var(--control-md)-1.25rem)/2)] peer-data-[size=lg]/menu-button:top-[calc((var(--control-lg)-1.25rem)/2)] peer-data-[size=sm]/menu-button:top-[calc((var(--row-lg)-1.25rem)/2)] after:absolute after:-inset-2 hover:bg-hover-fill hover:text-sidebar-accent-foreground focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-sidebar-ring focus-visible:outline-solid md:after:hidden [&>svg]:size-(--icon-size) [&>svg]:shrink-0", showOnHover &&
                "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 peer-data-active/menu-button:text-sidebar-accent-foreground aria-expanded:opacity-100 md:opacity-0", className),
        }, props),
        render,
        state: {
            slot: "sidebar-menu-action",
            sidebar: "menu-action",
        },
    });
}
function SidebarMenuBadge({ className, ...props }) {
    return (_jsx("div", { "data-slot": "sidebar-menu-badge", "data-sidebar": "menu-badge", className: cn("pointer-events-none absolute inset-e-1 flex h-5 min-w-5 items-center justify-center rounded-item px-1 text-caption font-medium text-sidebar-foreground tabular-nums select-none group-data-[collapsible=icon]:hidden peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-[calc((var(--control-md)-1.25rem)/2)] peer-data-[size=lg]/menu-button:top-[calc((var(--control-lg)-1.25rem)/2)] peer-data-[size=sm]/menu-button:top-[calc((var(--row-lg)-1.25rem)/2)] peer-data-active/menu-button:text-sidebar-accent-foreground", className), ...props }));
}
function SidebarMenuSkeleton({ className, showIcon = false, ...props }) {
    // Random width between 50 to 90%.
    const [width] = React.useState(() => {
        return `${Math.floor(Math.random() * 40) + 50}%`;
    });
    return (_jsxs("div", { "data-slot": "sidebar-menu-skeleton", "data-sidebar": "menu-skeleton", className: cn("flex h-control-md items-center gap-2 rounded-item px-2", className), ...props, children: [showIcon && (_jsx(Skeleton, { className: "size-4 rounded-item", "data-sidebar": "menu-skeleton-icon" })), _jsx(Skeleton, { className: "h-4 max-w-(--skeleton-width) flex-1", "data-sidebar": "menu-skeleton-text", style: {
                    "--skeleton-width": width,
                } })] }));
}
function SidebarMenuSub({ className, ...props }) {
    return (_jsx("ul", { "data-slot": "sidebar-menu-sub", "data-sidebar": "menu-sub", className: cn("mx-3.5 flex min-w-0 flex-col gap-1 border-s border-sidebar-border px-2.5 py-0.5 relative inset-s-px group-data-[collapsible=icon]:hidden", className), ...props }));
}
function SidebarMenuSubItem({ className, ...props }) {
    return (_jsx("li", { "data-slot": "sidebar-menu-sub-item", "data-sidebar": "menu-sub-item", className: cn("group/menu-sub-item relative", className), ...props }));
}
function SidebarMenuSubButton({ render, size = "md", isActive = false, className, ...props }) {
    return useRender({
        defaultTagName: "a",
        props: mergeProps({
            className: cn("relative flex h-row-lg min-w-0 ltr:-inset-s-px rtl:inset-s-px items-center gap-2 overflow-hidden rounded-item px-2 text-sidebar-foreground outline-hidden group-data-[collapsible=icon]:hidden hover:text-sidebar-accent-foreground not-in-data-sidebar-scope:hover:bg-hover-fill focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-sidebar-ring focus-visible:outline-solid active:text-sidebar-accent-foreground not-in-data-sidebar-scope:active:bg-hover-fill disabled:pointer-events-none disabled:opacity-disabled aria-disabled:pointer-events-none aria-disabled:opacity-disabled data-[size=md]:text-body data-[size=sm]:text-caption data-active:bg-selected-fill data-active:text-sidebar-accent-foreground data-active:hover:bg-selected-fill data-active:active:bg-selected-fill [&>span:last-child]:truncate [&>svg]:size-(--icon-size) [&>svg]:shrink-0 [&>svg]:text-sidebar-accent-foreground", className),
        }, props),
        render,
        state: {
            slot: "sidebar-menu-sub-button",
            sidebar: "menu-sub-button",
            size,
            active: isActive,
        },
    });
}
export { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupAction, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInput, SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarMenuSkeleton, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, SidebarRail, SidebarSeparator, SidebarTrigger, useSidebar, };
