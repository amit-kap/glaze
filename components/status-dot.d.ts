import type * as React from "react";
declare const states: {
    readonly active: "bg-primary";
    readonly busy: "bg-primary motion-safe:animate-breathe";
    readonly paused: "bg-linear-to-r from-primary from-50% to-transparent to-50% inset-ring-1 inset-ring-primary rtl:bg-linear-to-l";
    readonly waiting: "inset-ring-1 inset-ring-primary";
    readonly off: "bg-muted-foreground/50";
    readonly error: "bg-destructive";
};
type StatusDotState = keyof typeof states;
type StatusDotProps = Omit<React.ComponentProps<"span">, "children"> & {
    state: StatusDotState;
    /** Names the state for assistive tech. Leave it out when text beside the dot already says it. */
    label?: string;
};
/**
 * A small state indicator to put beside a line of text: running, working,
 * paused, waiting, off or failed. Decorative unless given a `label`.
 */
declare function StatusDot({ className, state, label, ...props }: StatusDotProps): React.JSX.Element;
export type { StatusDotProps, StatusDotState };
export { StatusDot };
