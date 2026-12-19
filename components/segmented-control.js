"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useHighlightLayer } from "../hooks/use-highlight-layer.js";
import { reserveWeight } from "../lib/label.js";
import { cn } from "../lib/utils.js";
// One choice from a short, always-visible set: mode, density, viewport.
// A radio group with a muted track and a pill behind the checked option, so a
// screen reader hears one choice from a set, not tabs without panels. Reach
// for ToggleGroup when several can be on at once, and Select when the list is
// too long to show at once.
//
// The pill is the highlight-scope layer, the same one menus use: the hook
// follows the row marked data-highlighted, and here that is the checked
// option. It is set from the value, so the pill sits on the checked option
// from the first render and only travels when the value changes.
function SegmentedControl({ className, label, size = "default", value, onValueChange, options, iconOnly = false, orientation = "horizontal", fullWidth = false, }) {
    const layerRef = useHighlightLayer();
    return (_jsx(RadioGroup, { ref: layerRef, "data-slot": "segmented-control", "data-size": size, "data-orientation": orientation, "data-full-width": fullWidth ? "" : undefined, "aria-label": label, value: value, onValueChange: (next) => onValueChange(next), className: cn("group/segmented-control highlight-scope no-scrollbar inline-flex w-fit max-w-full scroll-fade-x items-center justify-center-safe overflow-x-auto rounded-control bg-muted p-0.5 text-muted-foreground ring-1 ring-border ring-inset", 
        // The pill: the layer, drawn like Tabs' indicator.
        "after:border after:border-transparent after:bg-background after:shadow-raised after:duration-(--duration-moderate) dark:after:bg-input", "data-full-width:w-full data-[orientation=horizontal]:h-control-md data-[size=lg]:p-1 data-[size=lg]:data-[orientation=horizontal]:h-control-lg data-[size=xs]:data-[orientation=horizontal]:h-control-xs", "data-[orientation=vertical]:h-fit data-[orientation=vertical]:scroll-fade-y data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:overflow-x-hidden data-[orientation=vertical]:overflow-y-auto", className), children: options.map((option) => (_jsxs(Radio.Root, { value: option.value, disabled: option.disabled, "data-highlighted": option.value === value ? "" : undefined, "data-size": size, "data-orientation": orientation, className: cn("relative inline-flex h-[calc(var(--control-md)-var(--spacing))] flex-1 items-center justify-center-safe gap-2 rounded-item border border-transparent px-3 text-body font-medium whitespace-nowrap text-muted-foreground transition-[color,border-color,box-shadow,outline-color,font-weight] outline-none group-data-[orientation=vertical]/segmented-control:w-full group-data-[orientation=vertical]/segmented-control:flex-none group-data-[orientation=vertical]/segmented-control:justify-start group-data-[size=xs]/segmented-control:px-2 group-data-[size=xs]/segmented-control:text-caption hover:text-foreground focus-visible:border-ring data-[orientation=horizontal]:h-full data-[orientation=vertical]:data-[size=lg]:h-[calc(var(--control-lg)-var(--spacing)*2)] data-[orientation=vertical]:data-[size=xs]:h-[calc(var(--control-xs)-var(--spacing))] data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)", "data-checked:font-strong data-checked:text-foreground", 
            // Until the layer has measured (server render, first paint) the
            // checked option draws its own pill, so there is no empty frame.
            "group-[:not([data-highlight])]/segmented-control:data-checked:bg-background group-[:not([data-highlight])]/segmented-control:data-checked:shadow-raised dark:group-[:not([data-highlight])]/segmented-control:data-checked:bg-input", iconOnly && "px-0 group-data-[size=xs]/segmented-control:px-0", iconOnly &&
                "aspect-square flex-none group-data-[orientation=vertical]/segmented-control:justify-center"), children: [option.icon, iconOnly ? (_jsx("span", { className: "sr-only", children: option.label })) : (reserveWeight(option.label, "font-strong"))] }, option.value))) }));
}
export { SegmentedControl };
