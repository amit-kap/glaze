import * as React from "react";
import { type GradientEditorValue } from "./gradient-editor.shared.js";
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
declare function GradientEditor({ className, value, onValueChange, onValueCommitted, disabled, "aria-label": ariaLabel, ...props }: GradientEditorProps): React.JSX.Element;
export type { GradientEditorChangeReason, GradientEditorProps };
export { GradientEditor };
