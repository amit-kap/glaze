import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
declare const sizes: {
    readonly xs: "size-4 rounded-pill";
    readonly sm: "size-6 rounded-pill";
    readonly md: "size-9 rounded-pill";
};
/**
 * The checkerboard as a `background` value, for an inline style. In class
 * names, use the `bg-checker` utility.
 */
declare const checker = "repeating-conic-gradient(var(--checker-b) 0 25%, var(--checker-a) 0 50%) 0 0 / calc(var(--checker-size) * 2) calc(var(--checker-size) * 2)";
/**
 * A colour, drawn. The only way Glaze shows a colour value on its own: use it
 * in lists, drill-downs and headers, and let `ColorPicker` edit the value.
 * Decorative by default; pass `label` when the swatch is the only clue to what
 * the colour is, or `render` to make it a button.
 */
declare function ColorSwatch({ className, value, size, label, render, ...props }: useRender.ComponentProps<"span"> & {
    /** A fixed CSS colour, as `parseColor` reads it: hex, a colour name, rgb(), oklch() and so on. */
    value: string;
    size?: keyof typeof sizes;
    /** Names the colour for assistive tech. Omit when text beside it does. */
    label?: string;
}): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
export { ColorSwatch, checker };
