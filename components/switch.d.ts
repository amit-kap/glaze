import type { ReactNode } from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
type SwitchIcons = {
    icon?: undefined;
    checkedIcon?: undefined;
} | {
    /** Icon for the unchecked (start) side. */
    icon: ReactNode;
    /** Icon for the checked (end) side. */
    checkedIcon: ReactNode;
};
type SwitchProps = SwitchPrimitive.Root.Props & {
    size?: "sm" | "default";
} & SwitchIcons;
declare function Switch({ className, size, icon, checkedIcon, ...props }: SwitchProps): import("react").JSX.Element;
export { Switch };
export type { SwitchProps };
