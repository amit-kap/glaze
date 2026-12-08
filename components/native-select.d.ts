import * as React from "react";
type NativeSelectProps = Omit<React.ComponentProps<"select">, "size"> & {
    size?: "sm" | "default";
    /** `quiet`: no border or fill until hovered, for a value beside its label. */
    variant?: "default" | "quiet";
};
declare function NativeSelect({ className, size, variant, ...props }: NativeSelectProps): React.JSX.Element;
declare function NativeSelectOption({ className, ...props }: React.ComponentProps<"option">): React.JSX.Element;
declare function NativeSelectOptGroup({ className, ...props }: React.ComponentProps<"optgroup">): React.JSX.Element;
export { NativeSelect, NativeSelectOptGroup, NativeSelectOption };
