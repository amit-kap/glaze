import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "../lib/utils.js";
import { fieldState, fieldSurface, textControl, } from "../lib/control-styles.js";
function Textarea({ className, ...props }) {
    return (_jsx("textarea", { "data-slot": "textarea", className: cn(fieldSurface, "flex field-sizing-content min-h-(--textarea-min-height) w-full rounded-(--textarea-radius) px-2.5 py-2 placeholder:text-muted-foreground dark:bg-input/30", textControl, fieldState, className), ...props }));
}
export { Textarea };
