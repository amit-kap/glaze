import { type VariantProps } from "class-variance-authority";
import * as React from "react";
declare const numberFieldVariants: (props?: ({
    size?: "default" | "xs" | "lg" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/** How a value came about: typed and entered, stepped by a key, or scrubbed with the pointer. */
type NumberFieldChangeReason = "type" | "step" | "scrub";
type NumberFieldProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & VariantProps<typeof numberFieldVariants> & {
    /** The number shown. Null shows the placeholder, for an empty or mixed value. */
    value: number | null;
    onValueChange: (value: number, details: {
        reason: NumberFieldChangeReason;
    }) => void;
    /** The interaction is over: the scrub was released, the key step made, the typed value entered. */
    onValueCommitted?: (value: number | null) => void;
    /** Text or an icon at the start of the field. Dragging it scrubs the value. */
    label?: React.ReactNode;
    /** Shown after the number, for example `%` or `°`. */
    unit?: React.ReactNode;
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
    /** Names the field for assistive tech. The label is often a single letter or an icon. */
    "aria-label": string;
};
declare function NumberField({ className, size, value, onValueChange, onValueCommitted, label, unit, placeholder, min, max, step, largeStep, smallStep, format, disabled, "aria-invalid": ariaInvalid, "aria-label": ariaLabel, ...props }: NumberFieldProps): React.JSX.Element;
export type { NumberFieldChangeReason, NumberFieldProps };
export { NumberField, numberFieldVariants };
