import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@amit-kap/glaze/lib/utils"
import { trimText } from "@amit-kap/glaze/lib/label"

const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center-safe gap-1 rounded-control border border-transparent bg-clip-padding text-body font-medium whitespace-nowrap transition outline-none hover:bg-hover-fill hover:text-foreground focus-visible:border-ring disabled:pointer-events-none disabled:opacity-disabled aria-invalid:border-(--control-invalid-border) aria-invalid:ring-3 aria-invalid:ring-(--control-invalid-ring) aria-pressed:bg-selected-fill aria-pressed:hover:bg-selected-fill data-[state=on]:bg-selected-fill data-[state=on]:hover:bg-selected-fill [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border border-input bg-transparent",
      },
      size: {
        default:
          "h-control-md min-w-8 px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2",
        xs: "h-control-xs min-w-6 rounded-(--button-radius-xs) px-2 text-caption has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        lg: "h-control-lg min-w-9 px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2",
        icon: "size-control-md px-0",
        "icon-xs":
          "size-control-xs rounded-(--button-radius-xs) px-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        "icon-lg": "size-control-lg px-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    >
      {trimText(children)}
    </TogglePrimitive>
  )
}

export { Toggle, toggleVariants }
