"use client"

import { Button } from "@amit-kap/glaze/components/button"
import { cn } from "@amit-kap/glaze/lib/utils"
import { Eye, EyeOff, Minus } from "lucide-react"
import type * as React from "react"

/*
 * Property row: one entry of a stacked property in a side panel, such as one shadow or
 * one border. A line of fields, an optional second line under it (a colour, usually), and
 * at the end of the first line the controls every entry shares: show or hide, and remove.
 * Each control appears only when its handler is given. A hidden entry is drawn faded.
 */

type PropertyRowProps = Omit<React.ComponentProps<"div">, "hidden"> & {
  /** The first line: a few fields side by side. They share the width left of the controls. */
  children: React.ReactNode
  /** A second line under the fields, as wide as they are. */
  secondary?: React.ReactNode
  /** The entry is kept but not drawn. */
  hidden?: boolean
  /** Gives the row its show / hide control. */
  onHiddenChange?: (hidden: boolean) => void
  /** Gives the row its remove control. */
  onRemove?: () => void
  /** What the entry is, for the controls' names: "shadow" gives "Hide shadow", "Remove shadow". */
  name: string
}

function PropertyRow({
  className,
  children,
  secondary,
  hidden = false,
  onHiddenChange,
  onRemove,
  name,
  ...props
}: PropertyRowProps) {
  return (
    <div
      {...props}
      data-slot="property-row"
      data-hidden={hidden ? "" : undefined}
      className={cn(
        "flex min-w-0 flex-col gap-(--property-row-gap)",
        className
      )}
    >
      <div
        data-slot="property-row-line"
        className="flex min-w-0 items-center gap-(--property-row-gap)"
      >
        <div
          data-slot="property-row-fields"
          className={cn(
            "flex min-w-0 flex-1 items-center gap-(--property-row-gap)",
            hidden && "opacity-disabled"
          )}
        >
          {children}
        </div>
        <div
          data-slot="property-row-actions"
          className="flex shrink-0 items-center"
        >
          {onHiddenChange ? (
            <Button
              variant="ghost"
              size="icon-sm"
              className="cursor-default"
              aria-label={hidden ? `Show ${name}` : `Hide ${name}`}
              aria-pressed={hidden}
              data-slot="property-row-visibility"
              onClick={() => onHiddenChange(!hidden)}
            >
              {hidden ? <EyeOff /> : <Eye />}
            </Button>
          ) : null}
          {onRemove ? (
            <Button
              variant="ghost"
              size="icon-sm"
              className="cursor-default"
              aria-label={`Remove ${name}`}
              data-slot="property-row-remove"
              onClick={onRemove}
            >
              <Minus />
            </Button>
          ) : null}
        </div>
      </div>
      {secondary ? (
        <div
          data-slot="property-row-secondary"
          className={cn(
            "flex min-w-0 items-center gap-(--property-row-gap)",
            hidden && "opacity-disabled"
          )}
        >
          {secondary}
        </div>
      ) : null}
    </div>
  )
}

export type { PropertyRowProps }
export { PropertyRow }
