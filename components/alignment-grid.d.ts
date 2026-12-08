import * as React from "react";
type AlignmentAxisValue = "start" | "center" | "end";
interface AlignmentGridValue {
    x: AlignmentAxisValue;
    y: AlignmentAxisValue;
}
interface AlignmentGridProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
    /** The chosen cell, or null when no cell is chosen (for example a mixed selection, or an alignment the grid cannot show such as space-between). */
    value: AlignmentGridValue | null;
    onValueChange: (value: AlignmentGridValue) => void;
    /** Which way content flows. It only changes how the chosen cell is drawn: bars stacked for 'column', side by side for 'row'. Default 'row'. */
    direction?: "row" | "column";
    disabled?: boolean;
    /** Fills the width of its container, the cells sharing it equally. Default: 72px square. */
    fill?: boolean;
    "aria-label": string;
}
declare function AlignmentGrid({ className, value, onValueChange, direction, disabled, fill, onKeyDown, ...props }: AlignmentGridProps): React.JSX.Element;
export type { AlignmentAxisValue, AlignmentGridProps, AlignmentGridValue };
export { AlignmentGrid };
