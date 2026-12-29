import * as React from "react";
import { type ColorFormat, type Rgba } from "../lib/color.js";
type ColorPickerProps = {
    /** A fixed CSS colour, as `parseColor` reads it: hex, a colour name, rgb(), oklch() and so on. */
    value?: string;
    defaultValue?: string;
    /** Called with the colour written in the current format. */
    onValueChange?: (value: string, color: Rgba) => void;
    format?: ColorFormat;
    defaultFormat?: ColorFormat;
    onFormatChange?: (format: ColorFormat) => void;
    /** Colours to pick from; the row is hidden when omitted. */
    swatches?: string[];
    hideEyedropper?: boolean;
    /**
     * Leaves out the opacity slider and field, for colours that are always opaque. Every
     * reported colour is then opaque, and a translucent `value` is shown as opaque.
     * Showing it reports nothing.
     */
    hideOpacity?: boolean;
    /** Draw the picker in a card; the popover turns this off. */
    card?: boolean;
    /** Hide the swatch beside the sliders, for callers that already show it. */
    hidePreview?: boolean;
    /** Draw the saturation field short, for pickers that sit inside a row. */
    compact?: boolean;
    /** Hide the numeric channel row; sliders and the format carry editing. */
    showFields?: boolean;
    /** Sits after the eyedropper: a verdict on the colour, not a control. */
    accessory?: React.ReactNode;
    className?: string;
};
declare function ColorPicker({ value, defaultValue, onValueChange, format: formatProp, defaultFormat, onFormatChange, swatches, hideEyedropper, hideOpacity, card, hidePreview, compact, showFields, accessory, className, }: ColorPickerProps): React.JSX.Element;
export { ColorPicker };
export type { ColorFormat, ColorPickerProps };
