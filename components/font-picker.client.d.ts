import * as React from "react";
type FontFamilyGroup = {
    /** The group's title, for example "On this Mac". */
    label: string;
    /** The families of the group, already sorted by the caller. A family is in one group only. */
    families: readonly string[];
};
type FontFamilyPickerProps = {
    /** The chosen family, or null for none / a mixed selection. A value that is not offered is still shown as the current value. */
    value: string | null;
    onValueChange: (family: string) => void;
    /** Told when the list opens and closes, for example to refresh the families. The list keeps the families it opened with until it closes. */
    onOpenChange?: (open: boolean) => void;
    /** Shown when value is null. Default "Mixed". */
    placeholder?: string;
    disabled?: boolean;
    /**
     * Mutes the shown value: it is inherited, not set here. It is only a look, and the
     * picker works as usual, so drop it once the value is its own. Colour does not reach a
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
     */
    hoverAction?: React.ReactNode;
    "aria-label"?: string;
    /** Ids of text that describes the picker; it goes to the trigger. */
    "aria-describedby"?: string;
    /** With `hoverAction`, the layout classes go to its wrapper, as on `SelectTrigger`. */
    className?: string;
} & ({
    /** The families to offer in one list, already sorted by the caller. */
    families: readonly string[];
    groups?: never;
} | {
    /** The families to offer in titled groups, in order. A group with no match is not shown. */
    groups: readonly FontFamilyGroup[];
    families?: never;
});
declare function FontFamilyPicker({ families, groups, value, onValueChange, onOpenChange, placeholder, disabled, inherited, hoverAction, "aria-label": ariaLabel, "aria-describedby": ariaDescribedby, className, }: FontFamilyPickerProps): React.JSX.Element;
type FontWeightPickerProps = {
    /** The chosen weight (100 to 900), or null for a mixed selection. */
    value: number | null;
    onValueChange: (weight: number) => void;
    /** The weights to offer. Default: all nine. */
    weights?: readonly number[];
    /** Shown when value is null. Default "Mixed". */
    placeholder?: string;
    disabled?: boolean;
    /**
     * Mutes the shown value: it is inherited, not set here. It is only a look, and the
     * picker works as usual, so drop it once the value is its own. Colour does not reach a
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
     */
    hoverAction?: React.ReactNode;
    "aria-label"?: string;
    /** Ids of text that describes the picker; it goes to the trigger. */
    "aria-describedby"?: string;
    /** With `hoverAction`, the layout classes go to its wrapper, as on `SelectTrigger`. */
    className?: string;
};
declare function FontWeightPicker({ value, onValueChange, weights, placeholder, disabled, inherited, hoverAction, "aria-label": ariaLabel, "aria-describedby": ariaDescribedby, className, }: FontWeightPickerProps): React.JSX.Element;
export type { FontFamilyGroup, FontFamilyPickerProps, FontWeightPickerProps };
export { FontFamilyPicker, FontWeightPicker };
