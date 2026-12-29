import { numberFieldVariants } from "./number-field.shared.js";
import { type VariantProps } from "class-variance-authority";
import * as React from "react";
/** How a value came about: typed and entered, stepped by a key, or scrubbed with the pointer. */
type NumberFieldChangeReason = "type" | "step" | "scrub";
type NumberFieldChangeDetails = {
    reason: NumberFieldChangeReason;
    /**
     * How far a step or scrub moved the number in this call, after `min` and `max`: add it to
     * each of several values. A field with no number and no `stepFrom` has nothing to hold to
     * the limits, so there it is the whole step: hold each value to them yourself. Absent for
     * a typed number, and where `value` is to be set rather than added: an empty field that
     * steps from text not yet entered, or goes to a limit with Home or End without `stepFrom`.
     */
    delta?: number;
};
type NumberFieldProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & VariantProps<typeof numberFieldVariants> & {
    /** The number shown. Null shows the placeholder, for an empty or mixed value. */
    value: number | null;
    /**
     * In a field kept at null, each call of a step or scrub counts afresh: `value` is
     * `stepFrom`, or 0, moved by that call alone, not a running total. Use `details.delta`.
     */
    onValueChange: (value: number, details: NumberFieldChangeDetails) => void;
    /**
     * What an empty field steps and scrubs from, such as the width it is drawn at.
     * Default 0. The placeholder stays until `value` changes. No effect with a value.
     */
    stepFrom?: number;
    /**
     * The value is shown but not set, such as the width a layer is drawn at: a typed and
     * entered number is reported even when it equals `value`, so the caller can set it.
     * `onValueCommitted` follows once. A field that is emptied or given text that is not a
     * number then reports nothing. Default false.
     */
    measured?: boolean;
    /** The interaction is over: the scrub was released, the key step made, the typed value entered. */
    onValueCommitted?: (value: number | null) => void;
    /** Text or an icon at the start of the field. Dragging it scrubs the value. */
    label?: React.ReactNode;
    /** Shown after the number, for example `%` or `°`. */
    unit?: React.ReactNode;
    /**
     * One small icon button, such as Reset, inside the field's frame before the unit:
     * `<Button variant="ghost" size="icon-xs" aria-label="Reset"><RotateCcwIcon /></Button>`.
     * The field sizes and places it, so it needs no size classes, and keeps its room while
     * it is given. It shows on hover and keyboard focus, always where there is no hover,
     * and not in a disabled field. `false` or null leaves the field as without the prop.
     */
    hoverAction?: React.ReactNode;
    placeholder?: string;
    min?: number;
    max?: number;
    /** The arrow keys, and each pixel of a scrub, change the value by this much. Default 1. */
    step?: number;
    /** With Shift. Default 10. */
    largeStep?: number;
    /** With Alt. Default 0.1. */
    smallStep?: number;
    /** How the number is written. Default: no grouping, at most two decimals. */
    format?: Intl.NumberFormatOptions;
    disabled?: boolean;
    /**
     * Mutes the number: the value is inherited, not set here. It is only a look, and the
     * field edits as usual, so drop it once the value is the field's own. Colour does not
     * reach a screen reader: also say where the value comes from, for example in a tooltip
     * or with `aria-describedby`, which goes to the text field.
     */
    inherited?: boolean;
    /** Names the field for assistive tech. The label is often a single letter or an icon. */
    "aria-label": string;
};
declare function NumberField({ className, size, value, onValueChange, onValueCommitted, stepFrom, measured, label, unit, hoverAction, placeholder, min, max, step, largeStep, smallStep, format, disabled, inherited, "aria-describedby": ariaDescribedby, "aria-invalid": ariaInvalid, "aria-label": ariaLabel, ...props }: NumberFieldProps): React.JSX.Element;
export type { NumberFieldChangeDetails, NumberFieldChangeReason, NumberFieldProps, };
export { NumberField };
