"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from "./button.js";
import { cn } from "../lib/utils.js";
import { Eye, EyeOff, Minus } from "lucide-react";
function PropertyRow({ className, children, secondary, hidden = false, onHiddenChange, onRemove, name, ...props }) {
    return (_jsxs("div", { ...props, "data-slot": "property-row", "data-hidden": hidden ? "" : undefined, className: cn("flex min-w-0 flex-col gap-(--property-row-gap)", className), children: [_jsxs("div", { "data-slot": "property-row-line", className: "flex min-w-0 items-center gap-(--property-row-gap)", children: [_jsx("div", { "data-slot": "property-row-fields", className: cn("flex min-w-0 flex-1 items-center gap-(--property-row-gap)", hidden && "opacity-disabled"), children: children }), _jsxs("div", { "data-slot": "property-row-actions", className: "flex shrink-0 items-center", children: [onHiddenChange ? (_jsx(Button, { variant: "ghost", size: "icon-sm", className: "cursor-default", "aria-label": hidden ? `Show ${name}` : `Hide ${name}`, "aria-pressed": hidden, "data-slot": "property-row-visibility", onClick: () => onHiddenChange(!hidden), children: hidden ? _jsx(EyeOff, {}) : _jsx(Eye, {}) })) : null, onRemove ? (_jsx(Button, { variant: "ghost", size: "icon-sm", className: "cursor-default", "aria-label": `Remove ${name}`, "data-slot": "property-row-remove", onClick: onRemove, children: _jsx(Minus, {}) })) : null] })] }), secondary ? (_jsx("div", { "data-slot": "property-row-secondary", className: cn("flex min-w-0 items-center gap-(--property-row-gap)", hidden && "opacity-disabled"), children: secondary })) : null] }));
}
export { PropertyRow };
