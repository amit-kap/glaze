"use client"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amit-kap/glaze/components/collapsible"
import { cn } from "@amit-kap/glaze/lib/utils"
import { ChevronDown } from "lucide-react"
import type * as React from "react"

/*
 * Panel section: a titled block of a side panel that folds away. The title is the
 * trigger; controls for the section sit at the end of the header and stay usable while
 * the section is closed. Stack sections to build a panel. The header's inline padding is
 * --panel-padding; give the content `px-(--panel-padding)` to line up with the title. Set
 * data-control-size="md" on the panel to make every small control in it one size larger.
 */

type PanelSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  title: React.ReactNode
  /** Controls at the end of the header, for example an add button. */
  actions?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Draws a divider above the section. On by default; turn it off for the first section. */
  divided?: boolean
}

function PanelSection({
  className,
  title,
  actions,
  open,
  defaultOpen = true,
  onOpenChange,
  divided = true,
  children,
  ...props
}: PanelSectionProps) {
  return (
    <Collapsible
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      render={<section {...props} />}
      data-slot="panel-section"
      className={cn(
        "group/panel-section flex min-h-0 flex-col",
        divided && "border-t",
        className
      )}
    >
      <div
        data-slot="panel-section-header"
        className="flex h-control-lg shrink-0 items-center gap-1 ps-[calc(var(--panel-padding)-var(--spacing))] pe-(--panel-padding)"
      >
        <CollapsibleTrigger
          data-slot="panel-section-trigger"
          className="group/trigger flex h-control-sm min-w-0 flex-1 cursor-default items-center gap-1 rounded-item px-1 text-start text-body font-medium outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <ChevronDown
            aria-hidden="true"
            className="size-3 shrink-0 -rotate-90 text-muted-foreground transition-transform group-data-[panel-open]/trigger:rotate-0"
          />
          <span className="truncate group-data-[closed]/panel-section:text-muted-foreground">
            {title}
          </span>
        </CollapsibleTrigger>
        {actions ? (
          <div
            data-slot="panel-section-actions"
            className="flex shrink-0 items-center gap-0.5"
          >
            {actions}
          </div>
        ) : null}
      </div>
      <CollapsibleContent data-slot="panel-section-content" className="min-h-0">
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}

export type { PanelSectionProps }
export { PanelSection }
