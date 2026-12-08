import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from "../lib/utils.js";
import { Loader2Icon } from "lucide-react";
function Spinner({ className, label = "Loading", delayed, ...props }) {
    return (_jsx(Loader2Icon, { "data-slot": "spinner", role: "status", "aria-label": label, className: cn("size-4 animate-spin", delayed && "loading-delay", className), ...props }));
}
export { Spinner };
