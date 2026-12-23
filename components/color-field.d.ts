import { type ColorFormat, type Rgba } from "../lib/color.js";
import * as React from "react";
/** How a colour came about: typed, stepped or scrubbed in a field, or picked in the picker. */
type ColorFieldChangeReason = "type" | "step" | "scrub" | "pick";
type ColorFieldProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
    /** Any CSS colour. Null shows the placeholder, for an empty or mixed value. */
    value: string | null;
    /** `value` is the colour in `format` (hex is `#RRGGBB` or `#RRGGBBAA`); `color` is the same in numbers. */
    onValueChange: (value: string, color: Rgba, details: {
        reason: ColorFieldChangeReason;
    }) => void;
    /** The interaction is over: the picker closed, the scrub was released, the code was entered. */
    onValueCommitted?: () => void;
    /** The notation of the value written to `onValueChange`. Default `"hex"`. */
    format?: ColorFormat;
    placeholder?: string;
    /**
     * A word or a small icon at the end of the value's box, muted, for example "Default"
     * or "Mixed". It also describes the text field to assistive tech.
     */
    endAdornment?: React.ReactNode;
    /** Leaves out the opacity field, for colours that are always opaque. */
    hideOpacity?: boolean;
    disabled?: boolean;
    /** Names the colour, for example "Fill colour". */
    "aria-label": string;
};
declare function ColorField({ className, value, onValueChange, onValueCommitted, format, placeholder, endAdornment, hideOpacity, disabled, "aria-invalid": ariaInvalid, "aria-label": ariaLabel, ...props }: ColorFieldProps): React.JSX.Element;
export type { ColorFieldChangeReason, ColorFieldProps };
export { ColorField };
