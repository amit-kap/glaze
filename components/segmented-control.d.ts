import type { ReactNode } from "react";
export type SegmentedControlOption<T extends string> = {
    value: T;
    label: ReactNode;
    /** Drawn before the label. */
    icon?: ReactNode;
    disabled?: boolean;
};
declare function SegmentedControl<T extends string>({ className, label, size, value, onValueChange, options, iconOnly, orientation, fullWidth, }: {
    className?: string;
    /** Names the choice for assistive tech; not drawn. */
    label: string;
    size?: "mini" | "sm" | "default";
    value: T;
    onValueChange: (value: T) => void;
    options: SegmentedControlOption<T>[];
    /** Shows only the icons; each label becomes the option's accessible name. */
    iconOnly?: boolean;
    orientation?: "horizontal" | "vertical";
    /** Fills the width of its container, the options sharing it equally. */
    fullWidth?: boolean;
}): import("react").JSX.Element;
export { SegmentedControl };
