import type * as React from "react";
type PropertyRowProps = Omit<React.ComponentProps<"div">, "hidden"> & {
    /** The first line: a few fields side by side. They share the width left of the controls. */
    children: React.ReactNode;
    /** A second line under the fields, as wide as they are. */
    secondary?: React.ReactNode;
    /** The entry is kept but not drawn. */
    hidden?: boolean;
    /** Gives the row its show / hide control. */
    onHiddenChange?: (hidden: boolean) => void;
    /** Gives the row its remove control. */
    onRemove?: () => void;
    /** What the entry is, for the controls' names: "shadow" gives "Hide shadow", "Remove shadow". */
    name: string;
};
declare function PropertyRow({ className, children, secondary, hidden, onHiddenChange, onRemove, name, ...props }: PropertyRowProps): React.JSX.Element;
export type { PropertyRowProps };
export { PropertyRow };
