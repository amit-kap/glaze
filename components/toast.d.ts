import * as React from "react";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
declare const toast: import("@base-ui/react").ToastManager<any>;
declare function ToastProvider({ ...props }: ToastPrimitive.Provider.Props): React.JSX.Element;
declare function ToastPortal({ ...props }: ToastPrimitive.Portal.Props): React.JSX.Element;
declare function ToastViewport({ className, style, bottomOffset, ...props }: ToastPrimitive.Viewport.Props & {
    /** Lifts the viewport above a bottom bar. A number is pixels; a string is any CSS length. */
    bottomOffset?: number | string;
}): React.JSX.Element;
declare function Toast({ className, ...props }: ToastPrimitive.Root.Props): React.JSX.Element;
declare function ToastContent({ className, ...props }: ToastPrimitive.Content.Props): React.JSX.Element;
declare function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props): React.JSX.Element;
declare function ToastDescription({ className, ...props }: ToastPrimitive.Description.Props): React.JSX.Element;
declare function ToastAction({ className, render, ...props }: ToastPrimitive.Action.Props): React.JSX.Element;
declare function ToastClose({ className, children, render, ...props }: ToastPrimitive.Close.Props): React.JSX.Element;
declare function Toaster({ children, toastManager, bottomOffset, ...props }: ToastPrimitive.Provider.Props & {
    /** Lifts the toasts above a bottom bar. A number is pixels; a string is any CSS length. */
    bottomOffset?: number | string;
}): React.JSX.Element;
declare const createToastManager: typeof ToastPrimitive.createToastManager;
declare const useToastManager: typeof ToastPrimitive.useToastManager;
export { Toaster, Toast, ToastAction, ToastClose, ToastContent, ToastDescription, ToastPortal, ToastProvider, ToastTitle, ToastViewport, createToastManager, toast, useToastManager, };
