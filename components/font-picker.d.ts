import * as React from "react";
declare const FONT_WEIGHTS: readonly [{
    readonly value: 100;
    readonly label: "Thin";
}, {
    readonly value: 200;
    readonly label: "Extra Light";
}, {
    readonly value: 300;
    readonly label: "Light";
}, {
    readonly value: 400;
    readonly label: "Regular";
}, {
    readonly value: 500;
    readonly label: "Medium";
}, {
    readonly value: 600;
    readonly label: "Semi Bold";
}, {
    readonly value: 700;
    readonly label: "Bold";
}, {
    readonly value: 800;
    readonly label: "Extra Bold";
}, {
    readonly value: 900;
    readonly label: "Black";
}];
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
    "aria-label"?: string;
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
declare function FontFamilyPicker({ families, groups, value, onValueChange, onOpenChange, placeholder, disabled, "aria-label": ariaLabel, className, }: FontFamilyPickerProps): React.JSX.Element;
type FontWeightPickerProps = {
    /** The chosen weight (100 to 900), or null for a mixed selection. */
    value: number | null;
    onValueChange: (weight: number) => void;
    /** The weights to offer. Default: all nine. */
    weights?: readonly number[];
    /** Shown when value is null. Default "Mixed". */
    placeholder?: string;
    disabled?: boolean;
    "aria-label"?: string;
    className?: string;
};
declare function FontWeightPicker({ value, onValueChange, weights, placeholder, disabled, "aria-label": ariaLabel, className, }: FontWeightPickerProps): React.JSX.Element;
export type { FontFamilyGroup, FontFamilyPickerProps, FontWeightPickerProps };
export { FONT_WEIGHTS, FontFamilyPicker, FontWeightPicker };
