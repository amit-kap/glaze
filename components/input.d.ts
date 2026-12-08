import * as React from "react";
declare function Input({ className, type, size, variant, ...props }: Omit<React.ComponentProps<"input">, "size"> & {
    size?: "mini" | "sm" | "default";
    /** `quiet`: no border or fill until hovered, for a value beside its label. */
    variant?: "default" | "quiet";
}): React.JSX.Element;
export { Input };
