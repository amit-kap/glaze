"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "../lib/utils.js";
import { choiceState } from "../lib/control-styles.js";
function Switch({ className, size = "default", ...props }) {
    return (_jsx(SwitchPrimitive.Root, { "data-slot": "switch", "data-size": size, className: cn("peer group/switch relative inline-flex shrink-0 items-center rounded-pill border border-transparent transition outline-none group-has-[:focus-visible]/field-label:border-transparent group-has-[:focus-visible]/field-label:ring-0 after:absolute after:-inset-x-3 after:-inset-y-2 data-[size=default]:h-(--switch-height) data-[size=default]:w-(--switch-width) data-[size=sm]:h-(--switch-height-sm) data-[size=sm]:w-(--switch-width-sm) data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80", choiceState, className), ...props, children: _jsx(SwitchPrimitive.Thumb, { "data-slot": "switch-thumb", className: "pointer-events-none block rounded-pill bg-background ring-0 transition-transform group-data-[size=default]/switch:size-(--switch-thumb) group-data-[size=sm]/switch:size-(--switch-thumb-sm) group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-(--spacing(0.5)))] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-(--spacing(0.5)))] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground" }) }));
}
export { Switch };
