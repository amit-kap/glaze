import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@amit-kap/glaze/lib/utils"
import { trimText } from "@amit-kap/glaze/lib/label"

const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center-safe gap-1 overflow-clip rounded-(--badge-radius) border border-transparent font-medium whitespace-nowrap transition focus-visible:border-ring aria-invalid:border-(--control-invalid-border) aria-invalid:ring-(--control-invalid-ring) [&>svg]:pointer-events-none",
  {
    variants: {
      size: {
        default:
          "h-5 px-2 text-caption has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&>svg]:size-(--icon-size)!",
        sm: "h-4 px-1.5 text-caption has-data-[icon=inline-end]:pe-1 has-data-[icon=inline-start]:ps-1 [&>svg]:size-3!",
      },
      variant: {
        default:
          "bg-(--badge-fill) text-(--badge-ink) [a]:hover:bg-(--badge-fill)/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive dark:bg-destructive/20 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
        // No fill or border: for metadata that should not compete with the content beside it.
        quiet: "text-muted-foreground [a]:hover:text-foreground",
        critical:
          "bg-severity-critical/10 text-severity-critical dark:bg-severity-critical/20",
        high: "bg-severity-high/10 text-severity-high dark:bg-severity-high/20",
        medium:
          "bg-severity-medium/10 text-severity-medium dark:bg-severity-medium/20",
        low: "bg-severity-low/10 text-severity-low dark:bg-severity-low/20",
        success: "bg-success/10 text-success dark:bg-success/20",
        warning: "bg-warning/10 text-warning dark:bg-warning/20",
        status: "bg-status/10 text-status dark:bg-status/20",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  size = "default",
  render,
  children,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant, size }), className),
        children: trimText(children),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
      size,
    },
  })
}

export { Badge, badgeVariants }
