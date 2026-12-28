"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { cn } from "@amit-kap/glaze/lib/utils"
import {
  fieldHoverOverAction,
  fieldHoverOverActionQuiet,
  fieldInherited,
  fieldSize,
  fieldState,
  fieldStateQuiet,
  fieldSurface,
} from "@amit-kap/glaze/lib/control-styles"
import {
  popupLayer,
  popupMotion,
  popupSurface,
} from "@amit-kap/glaze/lib/popup-styles"
import {
  HoverActionRoom,
  HoverActionTrigger,
} from "@amit-kap/glaze/lib/hover-action"
import { useHighlightLayer } from "@amit-kap/glaze/hooks/use-highlight-layer"
import { ChevronDownIcon, CheckIcon, ChevronUpIcon } from "lucide-react"
import { usePopupMount } from "@amit-kap/glaze/lib/popup-scope"

const Select = SelectPrimitive.Root

// A flex box draws no ellipsis, so a value that is only text is a block. Its direction is
// the text's own, to show its start, and `match-parent` keeps it on the field's side
// (Chrome and Safari know it with the prefix only).
const textValue =
  "text-start *:data-[slot=select-value]:not-has-[*]:block *:data-[slot=select-value]:not-has-[*]:truncate *:data-[slot=select-value]:not-has-[*]:[unicode-bidi:plaintext] *:data-[slot=select-value]:not-has-[*]:[text-align:-webkit-match-parent] *:data-[slot=select-value]:not-has-[*]:supports-[text-align:match-parent]:[text-align:match-parent]"

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1", className)}
      {...props}
    />
  )
}

/**
 * The shown value. Text alone ends in an ellipsis when it is too long. Beside an icon or
 * another element, wrap the text so that it can too:
 * `<span dir="auto" className="truncate">{label}</span>`.
 */
function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("flex flex-1 text-start", className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  size = "default",
  variant = "default",
  inherited = false,
  hoverAction,
  ref,
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: "xs" | "default" | "lg"
  /** `quiet`: no border or fill until hovered, for a value beside its label. */
  variant?: "default" | "quiet"
  /**
   * Mutes the shown value: it is inherited, not set here. It is only a look, and the
   * select works as usual, so drop it once the value is its own. Colour does not reach a
   * screen reader: also say where the value comes from, for example in a tooltip or with
   * `aria-describedby`.
   */
  inherited?: boolean
  /**
   * One small icon button, such as Reset, inside the field's frame before the chevron:
   * `<Button variant="ghost" size="icon-xs" aria-label="Reset"><RotateCcwIcon /></Button>`.
   * The field sizes and places it, so it needs no size classes, and keeps its room while
   * it is given. It shows on hover and keyboard focus, always where there is no hover,
   * and not in a disabled field. `false` or null leaves the field as without the prop.
   * The trigger is a button, so the action lies over it, in a wrapper drawn only when the
   * prop is given. The wrapper takes the layout classes of `className` (width, flex, grid
   * place, margin, order, position, `hidden`) and the trigger fills it; other classes,
   * `ref` and the rest stay on the trigger. A trigger as wide as its value gets wider by
   * the action's room.
   */
  hoverAction?: React.ReactNode
}) {
  return (
    <HoverActionTrigger
      action={hoverAction}
      slot={
        (props as { "data-slot"?: string })["data-slot"] ?? "select-trigger"
      }
      xs={size === "xs"}
      className={typeof className === "string" ? className : undefined}
      triggerRef={ref}
      hoverClassName={
        variant === "quiet" ? fieldHoverOverActionQuiet : fieldHoverOverAction
      }
    >
      <SelectPrimitive.Trigger
        data-slot="select-trigger"
        data-size={size}
        data-variant={variant}
        data-inherited={inherited ? "" : undefined}
        className={cn(
          fieldSurface,
          fieldSize.default,
          "flex w-fit items-center justify-between gap-1.5 py-2 ps-2.5 pe-2 text-body whitespace-nowrap select-none data-placeholder:text-muted-foreground data-[size=default]:h-control-md data-[size=lg]:h-control-lg data-[size=xs]:h-control-xs data-[size=xs]:gap-1 data-[size=xs]:rounded-(--button-radius-xs) data-[size=xs]:py-0 data-[size=xs]:ps-2 data-[size=xs]:pe-1.5 data-[size=xs]:text-caption *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
          textValue,
          variant === "quiet" ? fieldStateQuiet : fieldState,
          // An icon beside the value keeps its colour.
          inherited && [
            fieldInherited,
            "[&>svg:not([class*='text-'])]:text-foreground",
          ]
        )}
        {...props}
      >
        {children}
        <HoverActionRoom />
        <SelectPrimitive.Icon
          data-slot="select-icon"
          className="pointer-events-none flex text-muted-foreground"
        >
          <ChevronDownIcon className="in-data-[size=xs]:size-(--icon-size).5 size-(--icon-size)" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
    </HoverActionTrigger>
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  >) {
  const layerRef = useHighlightLayer<HTMLDivElement>()
  const { container, scope } = usePopupMount()
  return scope.wrap(
    <SelectPrimitive.Portal container={container}>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className={popupLayer}
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          {...scope.props}
          data-align-trigger={alignItemWithTrigger}
          className={cn(
            popupSurface,
            popupMotion,
            "relative isolate z-overlay flex max-h-(--available-height) w-(--anchor-width) min-w-36 flex-col overflow-hidden data-[align-trigger=true]:animate-none",
            className
          )}
          {...props}
        >
          {/* The list scrolls, not the popup, so the edge fade never touches
              the surface. It replaces the scroll arrows, which sat over the
              fade and the first and last rows. */}
          <SelectPrimitive.List
            ref={layerRef}
            className="highlight-scope min-h-0 flex-1 scroll-list overflow-x-hidden overflow-y-auto p-1"
          >
            {children}
          </SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn(
        "px-1.5 py-1 text-caption text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-pointer items-center gap-1.5 rounded-item row-fit ps-1.5 pe-8 text-body outline-hidden select-none focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size) *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute inset-e-2 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

// Exported for compatibility, but SelectContent no longer renders them: the
// list fades where it has more rows (decision 34).
function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "top-0 z-raised flex w-full items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className
      )}
      {...props}
    >
      <ChevronUpIcon />
    </SelectPrimitive.ScrollUpArrow>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "bottom-0 z-raised flex w-full items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className
      )}
      {...props}
    >
      <ChevronDownIcon />
    </SelectPrimitive.ScrollDownArrow>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
