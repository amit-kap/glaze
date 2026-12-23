import * as React from "react";
type AlignmentAxisValue = "start" | "center" | "end";
/** Spreads content out along the direction (space between, around and evenly). */
type AlignmentSpreadValue = "between" | "around" | "evenly";
/** Places content across the direction in a way that is not one of the three points. */
type AlignmentCrossValue = "stretch" | "baseline";
interface AlignmentGridValue {
    x: AlignmentAxisValue;
    y: AlignmentAxisValue;
}
/**
 * What the grid can show: a cell, or a spread value on the axis along `direction` (`x` in a
 * row, `y` in a column) and `stretch` or `baseline` on the other one.
 */
interface AlignmentGridShownValue {
    x: AlignmentAxisValue | AlignmentSpreadValue | AlignmentCrossValue;
    y: AlignmentAxisValue | AlignmentSpreadValue | AlignmentCrossValue;
}
interface AlignmentGridProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
    /** The alignment to show, or null when there is none to show (for example a mixed selection). A spread value belongs on the axis along `direction`, and `stretch` or `baseline` on the other; on the wrong axis nothing is drawn. */
    value: AlignmentGridShownValue | null;
    /** A cell was picked: always one of the nine points. */
    onValueChange: (value: AlignmentGridValue) => void;
    /** Which way content flows. It only changes how the value is drawn: bars stacked for 'column', side by side for 'row'. Default 'row'. */
    direction?: "row" | "column";
    disabled?: boolean;
    /** Fills the width of its container, the cells sharing it equally. Default: 72px square. */
    fill?: boolean;
    "aria-label": string;
}
declare function AlignmentGrid({ className, value, onValueChange, direction, disabled, fill, onKeyDown, onFocus, onBlur, ...props }: AlignmentGridProps): React.JSX.Element;
export type { AlignmentAxisValue, AlignmentCrossValue, AlignmentGridProps, AlignmentGridShownValue, AlignmentGridValue, AlignmentSpreadValue, };
export { AlignmentGrid };
