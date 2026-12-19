"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import {
  fieldSize,
  fieldSurface,
  fieldWithinState,
} from "@amit-kap/glaze/lib/control-styles"
import { cn } from "@amit-kap/glaze/lib/utils"

import { Button } from "@amit-kap/glaze/components/button"
import { Input } from "@amit-kap/glaze/components/input"
import { Textarea } from "@amit-kap/glaze/components/textarea"

function InputGroup({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & {
  /** The height of the box, like Input's: `xs`, `default` or `lg`. */
  size?: "xs" | "default" | "lg"
}) {
  return (
    <div
      data-slot="input-group"
      data-size={size}
      role="group"
      className={cn(
        fieldSurface,
        fieldSize.default,
        "group/input-group relative flex w-full min-w-0 items-center data-[size=lg]:h-control-lg data-[size=xs]:h-control-xs data-[size=xs]:rounded-(--button-radius-xs)",
        fieldWithinState,
        // Native validation, once the user has touched the field.
        "in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-[[data-slot]:user-invalid]:border-(--control-invalid-border) has-[[data-slot]:user-invalid]:ring-3 has-[[data-slot]:user-invalid]:ring-(--control-invalid-ring) has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto has-[>textarea]:rounded-(--textarea-radius) dark:bg-input/30 has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pe-1.5 has-[>[data-align=inline-start]]:[&>input]:ps-1.5",
        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-body font-medium text-muted-foreground select-none group-data-[disabled=true]/input-group:opacity-disabled group-data-[size=xs]/input-group:text-caption [&>kbd]:rounded-(--input-group-kbd-radius) [&>svg:not([class*='size-'])]:size-(--icon-size)",
  {
    variants: {
      align: {
        "inline-start":
          "has-[>button]:-ms-1.2 has-[>kbd]:-ms-0.6 order-first ps-2",
        "inline-end":
          "has-[>button]:-me-1.2 has-[>kbd]:-me-0.6 order-last pe-2",
        "block-start":
          "order-first w-full justify-start px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2",
        "block-end":
          "order-last w-full justify-start px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return
        }
        e.currentTarget.parentElement?.querySelector("input")?.focus()
      }}
      {...props}
    />
  )
}

const inputGroupButtonVariants = cva(
  "flex items-center gap-2 text-body shadow-none",
  {
    variants: {
      size: {
        xs: "h-control-xs gap-1 rounded-(--input-group-button-radius) px-1.5 text-caption [&>svg:not([class*='size-'])]:size-(--icon-size)",
        default: "",
        lg: "h-control-lg",
        "icon-xs":
          "size-control-xs rounded-(--input-group-button-radius) p-0 has-[>svg]:p-0",
        icon: "size-control-md p-0 has-[>svg]:p-0",
        "icon-lg": "size-control-lg p-0 has-[>svg]:p-0",
      },
    },
    defaultVariants: {
      size: "xs",
    },
  }
)

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size" | "type"> &
  VariantProps<typeof inputGroupButtonVariants> & {
    type?: "button" | "submit" | "reset"
  }) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-body text-muted-foreground group-data-[size=xs]/input-group:text-caption [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className
      )}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        "flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 group-data-[size=lg]/input-group:h-control-lg group-data-[size=xs]/input-group:h-control-xs group-data-[size=xs]/input-group:text-caption user-invalid:ring-0 focus-visible:ring-0 disabled:opacity-100 aria-invalid:ring-0 dark:bg-transparent group-data-[size=xs]/input-group:pointer-coarse:text-[length:max(1rem,var(--type-body))]",
        className
      )}
      {...props}
    />
  )
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(
        "flex-1 resize-none rounded-none border-0 bg-transparent py-2 shadow-none ring-0 user-invalid:ring-0 focus-visible:ring-0 disabled:opacity-100 aria-invalid:ring-0 dark:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
}
