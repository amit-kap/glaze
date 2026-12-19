import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "@amit-kap/glaze/lib/utils"

type ListRowProps = useRender.ComponentProps<"div"> & {
  /** Marks the current row of the list. Set `aria-current` or `aria-selected` yourself for assistive tech. */
  selected?: boolean
  /**
   * The hover fill. `tint` (default) is see-through and shows what is under
   * the row; `solid` is opaque, so the row reads the same on any surface.
   */
  hover?: "tint" | "solid"
}

/**
 * A plain row for dense lists: nav lists, page lists and trees. One control
 * height tall (`--control-md`), an icon slot, a label and trailing actions.
 * Renders a `div`; pass `render={<button />}` or `render={<a />}` to make it
 * the control. Rows stack with no gap; put `list-stack` on the element that
 * holds them to space them by `--list-gap`. A row with `ListRowActions` buttons stays a `div`, since a
 * button cannot hold buttons.
 */
function ListRow({
  className,
  selected,
  hover = "tint",
  render,
  ...props
}: ListRowProps) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "group/list-row flex h-control-md w-full min-w-0 items-center gap-1 rounded-item px-2 text-start text-body transition-colors outline-none select-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-disabled data-selected:bg-selected-fill data-selected:hover:bg-selected-fill",
          hover === "solid"
            ? "not-data-selected:hover:not-disabled:bg-background not-data-selected:hover:not-disabled:tint-hover"
            : "not-data-selected:hover:not-disabled:bg-hover-fill",
          className
        ),
      },
      {
        "data-selected": selected ? "" : undefined,
      } as React.ComponentProps<"div">,
      props
    ),
    render,
    state: { slot: "list-row" },
  })
}

/** The 16px slot in front of the label; it holds a glyph of the icon size. */
function ListRowIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="list-row-icon"
      className={cn(
        "flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className
      )}
      {...props}
    />
  )
}

/** The label: takes the rest of the row and cuts long text. */
function ListRowLabel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="list-row-label"
      className={cn("min-w-0 flex-1 truncate", className)}
      {...props}
    />
  )
}

/**
 * Trailing actions at the end of the row. With `reveal` they show while the
 * row is hovered, focused or selected, and stay in the tab order.
 */
function ListRowActions({
  className,
  reveal,
  ...props
}: React.ComponentProps<"div"> & { reveal?: boolean }) {
  return (
    <div
      data-slot="list-row-actions"
      data-reveal={reveal ? "" : undefined}
      className={cn(
        "ms-auto flex shrink-0 items-center gap-0.5 transition-opacity data-reveal:opacity-0 data-reveal:group-focus-within/list-row:opacity-100 data-reveal:group-hover/list-row:opacity-100 data-reveal:group-data-selected/list-row:opacity-100",
        className
      )}
      {...props}
    />
  )
}

export type { ListRowProps }
export { ListRow, ListRowActions, ListRowIcon, ListRowLabel }
