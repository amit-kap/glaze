"use client"

import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { cn } from "@amit-kap/glaze/lib/utils"
import { useHighlightLayer } from "@amit-kap/glaze/hooks/use-highlight-layer"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@amit-kap/glaze/components/dialog"
import {
  InputGroup,
  InputGroupAddon,
} from "@amit-kap/glaze/components/input-group"
import { SearchIcon, CheckIcon } from "lucide-react"

function Command({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        "flex size-full flex-col overflow-hidden rounded-container! bg-popover p-1 text-popover-foreground",
        className
      )}
      {...props}
    />
  )
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
  children: React.ReactNode
}) {
  return (
    <Dialog {...props}>
      <DialogHeader className="sr-only">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogContent
        className={cn(
          "top-1/3 translate-y-0 overflow-hidden rounded-container! p-0",
          className
        )}
        showCloseButton={showCloseButton}
      >
        {children}
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="p-1 pb-0">
      <InputGroup className="h-control-md! rounded-control! border-input/30 bg-input/30 shadow-none! *:data-[slot=input-group-addon]:ps-2!">
        <CommandPrimitive.Input
          data-slot="command-input"
          className={cn(
            "w-full text-body outline-hidden disabled:opacity-disabled",
            className
          )}
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon className="size-(--icon-size) shrink-0 opacity-disabled" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

// cmdk scrolls its selected row with scrollIntoView, which scrolls every
// ancestor up to the page, not only the list. Rows in a Glaze Command scroll
// the list itself and leave the page where it is.
function scrollRowInList(row: Element, list: HTMLElement) {
  const rowRect = row.getBoundingClientRect()
  const listRect = list.getBoundingClientRect()
  const style = getComputedStyle(list)
  // The rects are as drawn, so smaller while a dialog is still zooming open;
  // scrollTop and the scroll padding are not.
  const scale = listRect.height / list.offsetHeight || 1
  const above = (rowRect.top - listRect.top) / scale
  const below = (rowRect.bottom - listRect.bottom) / scale
  const top = above - (parseFloat(style.scrollPaddingTop) || 0)
  const bottom = below + (parseFloat(style.scrollPaddingBottom) || 0)
  if (top < 0) list.scrollTop += top
  else if (bottom > 0) list.scrollTop += bottom
}

function keepScrollInList(list: HTMLElement) {
  const patch = (row: Element) => {
    if (!(row instanceof HTMLElement)) return
    row.scrollIntoView = () => scrollRowInList(row, list)
  }
  const patchAll = () =>
    list.querySelectorAll("[cmdk-item], [cmdk-group-heading]").forEach(patch)
  patchAll()
  const rows = new MutationObserver(patchAll)
  rows.observe(list, { childList: true, subtree: true })
  return () => rows.disconnect()
}

function CommandList({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  // cmdk marks the current row data-selected="true" (the others "false"),
  // for the pointer and the arrows alike. cmdk wraps the ref it is given in a
  // new function on every render, which would re-attach the layer on every
  // key press (and cut its travel short), so the layer attaches from an
  // effect on a ref object instead.
  const listRef = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => listRef.current as HTMLDivElement)
  const attachLayer = useHighlightLayer<HTMLDivElement>(undefined, {
    selector: '[cmdk-item][data-selected="true"]',
    attribute: "data-selected",
  })
  React.useLayoutEffect(() => {
    if (!listRef.current) return
    return keepScrollInList(listRef.current)
  }, [])
  React.useEffect(() => {
    return attachLayer(listRef.current) as (() => void) | undefined
  }, [attachLayer])
  return (
    <CommandPrimitive.List
      ref={listRef}
      data-slot="command-list"
      className={cn(
        "highlight-scope max-h-72 scroll-list overflow-x-hidden overflow-y-auto outline-none [&_[cmdk-list-sizer]]:list-stack",
        className
      )}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("py-6 text-center text-body", className)}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden p-1 text-foreground **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-caption **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground **:[[cmdk-group-items]]:list-stack",
        className
      )}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn("-mx-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function CommandItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "group/command-item relative flex cursor-pointer items-center gap-2 rounded-item-sm px-2 row-fit text-body outline-hidden select-none [--row-fit:var(--control-md)] in-data-[slot=dialog-content]:rounded-control! data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-disabled data-selected:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size) data-selected:*:[svg]:text-foreground",
        className
      )}
      {...props}
    >
      {children}
      <CheckIcon className="ms-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
    </CommandPrimitive.Item>
  )
}

function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        "ms-auto text-caption tracking-shortcut text-muted-foreground group-data-selected/command-item:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
