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
    /**
     * One small icon button, such as Reset, inside the field's frame before `endAdornment`:
     * `<Button variant="ghost" size="icon-xs" aria-label="Reset"><RotateCcwIcon /></Button>`.
     * The field sizes and places it, so it needs no size classes, and keeps its room while
     * it is given. It shows on hover and keyboard focus, always where there is no hover,
     * and not in a disabled field. `false` or null leaves the field as without the prop.
     */
    hoverAction?: React.ReactNode;
    /**
     * For colours that are always opaque: leaves out the opacity field and the picker's
     * opacity, and every reported colour is opaque. A translucent `value` is shown as
     * opaque, and showing it reports nothing.
     */
    hideOpacity?: boolean;
    disabled?: boolean;
    /**
     * Mutes the hex code and the opacity's number: the colour is inherited, not set here.
     * It is only a look, and the field edits as usual, so drop it once the value is the
     * field's own. Colour does not reach a screen reader: also say where the value comes
     * from, for example in `endAdornment`, which describes the text field, in a tooltip or
     * with `aria-describedby`, which goes to the text field and the opacity field.
     */
    inherited?: boolean;
    /** Names the colour, for example "Fill colour". */
    "aria-label": string;
};
declare function ColorField({ className, value, onValueChange, onValueCommitted, format, placeholder, endAdornment, hoverAction, hideOpacity, disabled, inherited, "aria-describedby": describedBy, "aria-invalid": ariaInvalid, "aria-label": ariaLabel, ...props }: ColorFieldProps): React.JSX.Element;
export type { ColorFieldChangeReason, ColorFieldProps };
export { ColorField };
