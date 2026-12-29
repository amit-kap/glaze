import * as React from "react";
/** Whether a node draws anything, so `changed && <Button />` leaves no empty room. */
declare function hasHoverAction(action: React.ReactNode): boolean;
declare function HoverActionSlot({ className, xs, ...props }: React.ComponentProps<"span"> & {
    xs?: boolean;
}): React.JSX.Element;
/** Splits a caller's classes into the layout ones and the rest. */
declare function splitLayout(className: string): {
    layout: string;
    look: string;
};
/** Goes in front of a trigger's chevron. Nothing without an action. */
declare function HoverActionRoom(): React.JSX.Element | null;
type HoverActionTriggerProps = {
    action: React.ReactNode;
    slot: string;
    xs?: boolean;
    /** The caller's classes. */
    className?: string;
    /** The caller's ref to the trigger. */
    triggerRef?: React.Ref<HTMLButtonElement>;
    /** Classes that keep the trigger's hover look while the pointer is on the action. */
    hoverClassName: string;
    /**
     * The trigger, with a `HoverActionRoom` in it. It gets the ref, and the caller's
     * classes after its own, less the layout ones when it is wrapped.
     */
    children: React.ReactElement<{
        ref?: React.Ref<HTMLButtonElement>;
        className?: string;
    }>;
};
/**
 * A select-like trigger is a button, which cannot hold a button. So the action lies over
 * room the trigger keeps for it, in a wrapper that exists only when there is an action.
 * The wrapper takes the caller's layout classes, and the trigger fills it.
 */
declare function HoverActionTrigger({ action, slot, xs, className, triggerRef, hoverClassName, children, }: HoverActionTriggerProps): React.JSX.Element;
export { HoverActionRoom, HoverActionSlot, HoverActionTrigger, hasHoverAction, splitLayout, };
