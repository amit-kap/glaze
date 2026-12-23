import * as React from "react";
import { Radio } from "@base-ui/react/radio";
/** What an option puts on its radio: DOM attributes, handlers, ref and render. */
export type SegmentedControlOptionAttributes = Omit<React.ComponentPropsWithRef<"span">, "children" | "role" | "tabIndex"> & Pick<Radio.Root.Props, "render"> & {
    [key: `data-${string}`]: string | number | boolean | undefined;
};
export type SegmentedControlOption<T extends string> = {
    value: T;
    label: React.ReactNode;
    /** Drawn before the label. */
    icon?: React.ReactNode;
    disabled?: boolean;
    /**
     * Attributes for this option's radio, such as `id`, `aria-label` or
     * `data-testid`. `render` draws the radio through another part, such as a
     * tooltip trigger.
     */
    attrs?: SegmentedControlOptionAttributes;
};
declare function SegmentedControl<T extends string>({ className, label, size, value, onValueChange, options, iconOnly, orientation, fullWidth, itemClassName, }: {
    className?: string;
    /** Names the choice for assistive tech; not drawn. */
    label: string;
    size?: "xs" | "default" | "lg";
    value: T;
    onValueChange: (value: T) => void;
    options: SegmentedControlOption<T>[];
    /** Shows only the icons; each label becomes the option's accessible name. */
    iconOnly?: boolean;
    orientation?: "horizontal" | "vertical";
    /** Fills the width of its container, the options sharing it equally. */
    fullWidth?: boolean;
    /** Classes for every option, such as `size-8` to size an icon rail. */
    itemClassName?: string;
}): React.JSX.Element;
export { SegmentedControl };
