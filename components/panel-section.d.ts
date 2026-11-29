import type * as React from "react";
type PanelSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
    title: React.ReactNode;
    /** Controls at the end of the header, for example an add button. */
    actions?: React.ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Draws a divider above the section. On by default; turn it off for the first section. */
    divided?: boolean;
};
declare function PanelSection({ className, title, actions, open, defaultOpen, onOpenChange, divided, children, ...props }: PanelSectionProps): React.JSX.Element;
export type { PanelSectionProps };
export { PanelSection };
