import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"
import { cn } from "@amit-kap/glaze/lib/utils"

const line =
  "bg-border group-data-horizontal/separator:h-px group-data-horizontal/separator:min-w-4 group-data-vertical/separator:min-h-4 group-data-vertical/separator:w-px flex-1"

/** A line between things. With children, the line splits around them. */
function Separator({
  className,
  orientation = "horizontal",
  children,
  ...props
}: SeparatorPrimitive.Props) {
  if (children == null || children === false) {
    return (
      <SeparatorPrimitive
        data-slot="separator"
        orientation={orientation}
        className={cn(
          "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
          className
        )}
        {...props}
      />
    )
  }

  // No separator role here: screen readers skip what is inside one, and the
  // label has to be read.
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      role="none"
      aria-orientation={undefined}
      className={cn(
        "group/separator flex shrink-0 items-center gap-2 text-body text-muted-foreground data-horizontal:w-full data-vertical:flex-col data-vertical:self-stretch",
        className
      )}
      {...props}
    >
      <span aria-hidden="true" data-slot="separator-line" className={line} />
      <span data-slot="separator-label" className="min-w-0">
        {children}
      </span>
      <span aria-hidden="true" data-slot="separator-line" className={line} />
    </SeparatorPrimitive>
  )
}

export { Separator }
