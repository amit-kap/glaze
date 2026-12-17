import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@amit-kap/glaze/lib/utils"
import { Separator } from "@amit-kap/glaze/components/separator"

const markerVariants = cva(
  "group/marker relative flex min-h-4 w-full items-center gap-2 text-start text-body text-muted-foreground [&_svg:not([class*='size-'])]:size-(--icon-size) [a]:underline [a]:underline-offset-3 [a]:hover:text-foreground",
  {
    variants: {
      variant: {
        default: "",
        separator: "",
        border: "border-b border-border pb-2",
      },
    },
  }
)

function Marker({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"div"> & VariantProps<typeof markerVariants>) {
  // The separator variant draws its line with Separator, which splits it around the content.
  if (variant === "separator" && props.children != null) {
    const { children, ...rest } = props
    return (
      <Separator
        data-slot="marker"
        data-variant="separator"
        className={cn(markerVariants({ variant, className }))}
        render={render as React.ComponentProps<typeof Separator>["render"]}
        {...(rest as React.ComponentProps<typeof Separator>)}
      >
        <span className="flex min-w-0 items-center gap-2">{children}</span>
      </Separator>
    )
  }

  return (
    <MarkerElement
      className={className}
      variant={variant}
      render={render}
      {...props}
    />
  )
}

function MarkerElement({
  className,
  variant,
  render,
  ...props
}: useRender.ComponentProps<"div"> & VariantProps<typeof markerVariants>) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(markerVariants({ variant, className })),
      },
      props
    ),
    render,
    state: {
      slot: "marker",
      variant,
    },
  })
}

function MarkerIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="marker-icon"
      aria-hidden="true"
      className={cn(
        "size-4 shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className
      )}
      {...props}
    />
  )
}

function MarkerContent({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="marker-content"
      className={cn(
        "min-w-0 wrap-break-word group-data-[variant=separator]/marker:flex-none group-data-[variant=separator]/marker:text-center *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Marker, MarkerIcon, MarkerContent, markerVariants }
