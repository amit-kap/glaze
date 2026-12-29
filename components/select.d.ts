import * as React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
declare const Select: typeof SelectPrimitive.Root;
declare function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props): React.JSX.Element;
/**
 * The shown value. Text alone ends in an ellipsis when it is too long. Beside an icon or
 * another element, wrap the text so that it can too:
 * `<span dir="auto" className="truncate">{label}</span>`.
 */
declare function SelectValue({ className, ...props }: SelectPrimitive.Value.Props): React.JSX.Element;
declare function SelectTrigger({ className, size, variant, inherited, hoverAction, ref, children, ...props }: SelectPrimitive.Trigger.Props & {
    size?: "xs" | "default" | "lg";
    /** `quiet`: no border or fill until hovered, for a value beside its label. */
    variant?: "default" | "quiet";
    /**
     * Mutes the shown value: it is inherited, not set here. It is only a look, and the
     * select works as usual, so drop it once the value is its own. Colour does not reach a
     * screen reader: also say where the value comes from, for example in a tooltip or with
     * `aria-describedby`.
     */
    inherited?: boolean;
    /**
     * One small icon button, such as Reset, inside the field's frame before the chevron:
     * `<Button variant="ghost" size="icon-xs" aria-label="Reset"><RotateCcwIcon /></Button>`.
     * The field sizes and places it, so it needs no size classes, and keeps its room while
     * it is given. It shows on hover and keyboard focus, always where there is no hover,
     * and not in a disabled field. `false` or null leaves the field as without the prop.
     * The trigger is a button, so the action lies over it, in a wrapper drawn only when the
     * prop is given. The wrapper takes the layout classes of `className` (width, flex, grid
     * place, margin, order, position, `hidden`) and the trigger fills it; other classes,
     * `ref` and the rest stay on the trigger. A trigger as wide as its value gets wider by
     * the action's room.
     */
    hoverAction?: React.ReactNode;
}): React.JSX.Element;
declare function SelectContent({ className, children, side, sideOffset, align, alignOffset, alignItemWithTrigger, ...props }: SelectPrimitive.Popup.Props & Pick<SelectPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger">): React.ReactNode;
declare function SelectLabel({ className, ...props }: SelectPrimitive.GroupLabel.Props): React.JSX.Element;
declare function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props): React.JSX.Element;
declare function SelectSeparator({ className, ...props }: SelectPrimitive.Separator.Props): React.JSX.Element;
declare function SelectScrollUpButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>): React.JSX.Element;
declare function SelectScrollDownButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>): React.JSX.Element;
export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue, };
