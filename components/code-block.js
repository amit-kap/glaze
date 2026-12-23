"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { Button } from "./button.js";
import { cn } from "../lib/utils.js";
/**
 * Text to be copied as written: mono type on a muted surface, scrolling
 * sideways inside its own box (it never widens its container), with a copy
 * button.
 */
function CodeBlock({ className, children, copyable = true, copyLabel = "Copy", wrap = false, copy: copyText, onCopy, onCopyError, ...props }) {
    const [copied, setCopied] = React.useState(false);
    const timer = React.useRef(undefined);
    React.useEffect(() => () => clearTimeout(timer.current), []);
    async function copy() {
        try {
            await (copyText
                ? copyText(children)
                : navigator.clipboard.writeText(children));
        }
        catch (error) {
            onCopyError?.(error);
            return;
        }
        onCopy?.();
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1500);
    }
    return (_jsxs("div", { "data-slot": "code-block", className: cn("flex min-w-0 items-start gap-1 rounded-item bg-muted", className), ...props, children: [_jsx("pre", { dir: "ltr", "data-slot": "code-block-text", className: cn("min-w-0 flex-1 p-2 font-mono text-caption select-text", wrap ? "break-all whitespace-pre-wrap" : "overflow-x-auto"), children: children }), copyable ? (_jsx(Button, { variant: "ghost", size: "icon-xs", "data-slot": "code-block-copy", "aria-label": copied ? "Copied" : copyLabel, className: "m-0.5 shrink-0", onClick: () => void copy(), children: copied ? _jsx(CheckIcon, {}) : _jsx(CopyIcon, {}) })) : null] }));
}
export { CodeBlock };
