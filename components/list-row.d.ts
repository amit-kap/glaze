import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
type ListRowProps = useRender.ComponentProps<"div"> & {
    /** Marks the current row of the list. Set `aria-current` or `aria-selected` yourself for assistive tech. */
    selected?: boolean;
    /**
     * The hover fill. `tint` (default) is see-through and shows what is under
     * the row; `solid` is opaque, so the row reads the same on any surface.
     */
    hover?: "tint" | "solid";
};
/**
 * A plain row for dense lists: nav lists, page lists and trees. One control
 * height tall (`--control-md`), an icon slot, a label and trailing actions.
 * Renders a `div`; pass `render={<button />}` or `render={<a />}` to make it
 * the control. Rows stack with no gap; put `list-stack` on the element that
 * holds them to space them by `--list-gap`. A row with `ListRowActions` buttons stays a `div`, since a
 * button cannot hold buttons.
 */
declare function ListRow({ className, selected, hover, render, ...props }: ListRowProps): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/** The 16px slot in front of the label; it holds a glyph of the icon size. */
declare function ListRowIcon({ className, ...props }: React.ComponentProps<"span">): React.JSX.Element;
/** The label: takes the rest of the row and cuts long text. */
declare function ListRowLabel({ className, ...props }: React.ComponentProps<"span">): React.JSX.Element;
/**
 * Trailing actions at the end of the row. With `reveal` they show while the
 * row is hovered, focused or selected, and stay in the tab order.
 */
declare function ListRowActions({ className, reveal, ...props }: React.ComponentProps<"div"> & {
    reveal?: boolean;
}): React.JSX.Element;
export type { ListRowProps };
export { ListRow, ListRowActions, ListRowIcon, ListRowLabel };
