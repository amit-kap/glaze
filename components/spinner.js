"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useLoadingDelay } from "../hooks/use-loading-delay.js";
import { cn } from "../lib/utils.js";
import { Loader2Icon } from "lucide-react";
function Spinner({ className, label = "Loading", delayed, ...props }) {
    const passed = useLoadingDelay(delayed ?? false);
    if (delayed && !passed)
        return null;
    return (_jsx(Loader2Icon, { "data-slot": "spinner", role: "status", "aria-label": label, className: cn("size-4 animate-loop-spin", delayed &&
            "transition-opacity duration-(--duration-fade-fast) ease-standard starting:opacity-0", className), ...props }));
}
export { Spinner };
