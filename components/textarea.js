import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "../lib/utils.js";
import { fieldState, textControl } from "../lib/control-styles.js";
function Textarea({ className, ...props }) {
    return (_jsx("textarea", { "data-slot": "textarea", className: cn("flex field-sizing-content min-h-(--textarea-min-height) w-full rounded-(--textarea-radius) border border-input bg-(--input-fill) px-2.5 py-2 transition-colors outline-none placeholder:text-muted-foreground dark:bg-input/30", textControl, fieldState, className), ...props }));
}
export { Textarea };
