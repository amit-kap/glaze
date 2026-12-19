"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { cn } from "../lib/utils.js";
import { OTPInput, OTPInputContext } from "input-otp";
import { MinusIcon } from "lucide-react";
function InputOTP({ className, containerClassName, ...props }) {
    return (_jsx(OTPInput, { "data-slot": "input-otp", containerClassName: cn("cn-input-otp flex items-center has-disabled:opacity-disabled", containerClassName), spellCheck: false, className: className, ...props }));
}
function InputOTPGroup({ className, ...props }) {
    return (_jsx("div", { "data-slot": "input-otp-group", className: cn("flex items-center rounded-control has-aria-invalid:border-(--control-invalid-border) has-aria-invalid:ring-3 has-aria-invalid:ring-(--control-invalid-ring)", className), ...props }));
}
function InputOTPSlot({ index, className, ...props }) {
    const inputOTPContext = React.useContext(OTPInputContext);
    const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {};
    return (_jsxs("div", { "data-slot": "input-otp-slot", "data-active": isActive, className: cn("relative flex size-control-md items-center justify-center border-y border-e border-input text-body tabular-nums transition outline-none first:rounded-s-control first:border-s last:rounded-e-control hover:not-aria-invalid:border-(--control-hover-border) aria-invalid:border-(--control-invalid-border) data-[active=true]:z-raised data-[active=true]:border-ring data-[active=true]:aria-invalid:border-(--control-invalid-border) data-[active=true]:aria-invalid:ring-(--control-invalid-ring) dark:bg-input/30", className), ...props, children: [char, hasFakeCaret && (_jsx("div", { className: "pointer-events-none absolute inset-0 flex items-center justify-center", children: _jsx("div", { className: "h-4 w-px animate-loop-blink bg-foreground" }) }))] }));
}
function InputOTPSeparator({ ...props }) {
    return (_jsx("div", { "data-slot": "input-otp-separator", className: "flex items-center [&_svg:not([class*='size-'])]:size-(--icon-size)", role: "separator", ...props, children: _jsx(MinusIcon, {}) }));
}
export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };
