import * as React from "react";
interface GradientEditorStop {
    /** Any CSS colour. */
    color: string;
    /** Where the stop sits, 0 to 100. */
    position: number;
}
interface GradientEditorValue {
    kind: "linear" | "radial" | "conic";
    /** Degrees. Used by linear and conic; kept but not shown for radial. */
    angle: number;
    /** At least two, kept sorted by position. */
    stops: GradientEditorStop[];
}
/** How a change came about: typed, stepped by a key, scrubbed or dragged, or picked. */
type GradientEditorChangeReason = "type" | "step" | "scrub" | "pick";
type GradientEditorProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
    value: GradientEditorValue;
    onValueChange: (value: GradientEditorValue, details: {
        reason: GradientEditorChangeReason;
    }) => void;
    /** The interaction is over: a stop was let go, a picker closed, a number was entered. */
    onValueCommitted?: () => void;
    disabled?: boolean;
    /** Names the gradient, for example "Fill gradient". */
    "aria-label": string;
};
/** The CSS for a gradient. */
declare function gradientCss(value: GradientEditorValue): string;
declare function GradientEditor({ className, value, onValueChange, onValueCommitted, disabled, "aria-label": ariaLabel, ...props }: GradientEditorProps): React.JSX.Element;
export type { GradientEditorChangeReason, GradientEditorProps, GradientEditorStop, GradientEditorValue, };
export { GradientEditor, gradientCss };
