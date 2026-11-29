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
type FontFamilyPickerProps = {
    /** The families to offer, already sorted by the caller. */
    families: readonly string[];
    /** The chosen family, or null for none / a mixed selection. A value that is not in `families` is still shown as the current value. */
    value: string | null;
    onValueChange: (family: string) => void;
    /** Shown when value is null. Default "Mixed". */
    placeholder?: string;
    disabled?: boolean;
    "aria-label"?: string;
    className?: string;
};
declare function FontFamilyPicker({ families, value, onValueChange, placeholder, disabled, "aria-label": ariaLabel, className, }: FontFamilyPickerProps): import("react").JSX.Element;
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
declare function FontWeightPicker({ value, onValueChange, weights, placeholder, disabled, "aria-label": ariaLabel, className, }: FontWeightPickerProps): import("react").JSX.Element;
export type { FontFamilyPickerProps, FontWeightPickerProps };
export { FONT_WEIGHTS, FontFamilyPicker, FontWeightPicker };
