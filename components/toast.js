"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { cn } from "../lib/utils.js";
import { Button } from "./button.js";
import { XIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon, } from "lucide-react";
import { usePortalContainer } from "./portal-container.js";
const toast = ToastPrimitive.createToastManager();
function ToastProvider({ ...props }) {
    return _jsx(ToastPrimitive.Provider, { ...props });
}
function ToastPortal({ ...props }) {
    const container = usePortalContainer();
    return (_jsx(ToastPrimitive.Portal, { container: container, "data-slot": "toast-portal", ...props }));
}
function withOffset(style, offset) {
    if (offset === undefined)
        return style;
    const lift = {
        "--toast-bottom-offset": typeof offset === "number" ? `${offset}px` : offset,
    };
    return typeof style === "function"
        ? (state) => ({ ...style(state), ...lift })
        : { ...style, ...lift };
}
function ToastViewport({ className, style, bottomOffset, ...props }) {
    return (_jsx(ToastPrimitive.Viewport, { "data-slot": "toast-viewport", style: withOffset(style, bottomOffset), className: cn("pointer-events-none fixed inset-x-[calc(--spacing(4)+var(--safe-inline))] bottom-[calc(--spacing(4)+var(--safe-bottom)+var(--toast-bottom-offset,0px))] z-overlay mx-auto w-auto max-w-sm outline-none sm:inset-s-auto sm:inset-e-[calc(--spacing(4)+var(--safe-inline))] sm:mx-0 sm:w-full", className), ...props }));
}
function Toast({ className, ...props }) {
    return (_jsx(ToastPrimitive.Root, { "data-slot": "toast", className: cn("group/toast pointer-events-auto absolute inset-e-0 bottom-0 z-[calc(var(--toast-z)-var(--toast-index))] w-full origin-bottom rounded-(--toast-radius) border bg-popover text-popover-foreground shadow-modal will-change-transform outline-none select-none focus-visible:border-ring", "[--gap:var(--toast-gap)] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))] [--peek:var(--toast-peek)] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]", "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))] [transition:transform_var(--toast-stack-duration)_var(--motion-ease-enter),opacity_var(--toast-stack-duration),height_var(--duration-base)]", "after:absolute after:inset-s-0 after:top-full after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']", "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]", "data-limited:opacity-0 data-starting-style:[transform:translateY(150%)]", "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]", "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]", "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]", "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]", "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]", "data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]", "data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]", "data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]", "data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]", className), ...props }));
}
function ToastContent({ className, ...props }) {
    return (_jsx("div", { className: "flex h-full flex-col justify-center overflow-clip", children: _jsx(ToastPrimitive.Content, { "data-slot": "toast-content", className: cn("flex shrink-0 items-center gap-3 p-4 transition-opacity duration-(--toast-duration) ease-enter data-behind:opacity-0 data-expanded:opacity-100", className), ...props }) }));
}
function ToastTitle({ className, ...props }) {
    return (_jsx(ToastPrimitive.Title, { "data-slot": "toast-title", className: cn("text-body font-medium wrap-anywhere", className), ...props }));
}
function ToastDescription({ className, ...props }) {
    return (_jsx(ToastPrimitive.Description, { "data-slot": "toast-description", className: cn("text-body wrap-anywhere text-muted-foreground", className), ...props }));
}
function ToastAction({ className, render = _jsx(Button, { variant: "outline", size: "xs" }), ...props }) {
    return (_jsx(ToastPrimitive.Action, { "data-slot": "toast-action", render: render, className: cn("shrink-0", className), ...props }));
}
function ToastClose({ className, children, render = _jsx(Button, { variant: "ghost", size: "icon-xs" }), ...props }) {
    return (_jsx(ToastPrimitive.Close, { "data-slot": "toast-close", "aria-label": "Close toast", render: render, className: cn("relative shrink-0 text-muted-foreground after:absolute after:-inset-2 after:content-[''] hover:text-foreground", className), ...props, children: children ?? _jsx(XIcon, { "aria-hidden": "true" }) }));
}
function ToastIcon({ type }) {
    let icon = null;
    if (type === "success") {
        icon = _jsx(CircleCheckIcon, { "aria-hidden": "true" });
    }
    if (type === "info") {
        icon = _jsx(InfoIcon, { "aria-hidden": "true" });
    }
    if (type === "warning") {
        icon = _jsx(TriangleAlertIcon, { "aria-hidden": "true" });
    }
    if (type === "error") {
        icon = _jsx(OctagonXIcon, { className: "text-destructive", "aria-hidden": "true" });
    }
    if (type === "loading") {
        icon = _jsx(Loader2Icon, { className: "animate-loop-spin", "aria-hidden": "true" });
    }
    if (!icon) {
        return null;
    }
    return (_jsx("span", { "data-slot": "toast-icon", className: "shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-(--icon-size)", children: icon }));
}
function ToastList() {
    const { toasts } = ToastPrimitive.useToastManager();
    return toasts.map((toastItem) => (_jsx(Toast, { toast: toastItem, children: _jsxs(ToastContent, { children: [_jsx(ToastIcon, { type: toastItem.type }), _jsxs("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [_jsx(ToastTitle, {}), _jsx(ToastDescription, {})] }), _jsx(ToastAction, {}), _jsx(ToastClose, {})] }) }, toastItem.id)));
}
function Toaster({ children, toastManager = toast, bottomOffset, ...props }) {
    return (_jsxs(ToastProvider, { toastManager: toastManager, ...props, children: [children, _jsx(ToastPortal, { children: _jsx(ToastViewport, { bottomOffset: bottomOffset, children: _jsx(ToastList, {}) }) })] }));
}
const createToastManager = ToastPrimitive.createToastManager;
const useToastManager = ToastPrimitive.useToastManager;
export { Toaster, Toast, ToastAction, ToastClose, ToastContent, ToastDescription, ToastPortal, ToastProvider, ToastTitle, ToastViewport, createToastManager, toast, useToastManager, };
