import { cn } from "@amit-kap/glaze/lib/utils"
import { trimText } from "@amit-kap/glaze/lib/label"

function Kbd({ className, children, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      // In RTL a bracket with no letter beside it is drawn mirrored
      // and names the wrong key. `plaintext` lets each text take the direction
      // of its first letter, left to right if it has none. It is set on the
      // text only, so the key's own margins still follow the page. A key with
      // its own `dir` follows that.
      className={cn(
        "[&:dir(rtl):not([dir])>[data-slot=label]]:[unicode-bidi:plaintext]",
        "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-item-sm bg-muted px-1 font-sans text-caption font-medium text-muted-foreground select-none in-data-[slot=tooltip-content]:bg-background/20 in-data-[slot=tooltip-content]:text-background dark:in-data-[slot=tooltip-content]:bg-background/10 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className
      )}
      {...props}
    >
      {trimText(children)}
    </kbd>
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <kbd
      data-slot="kbd-group"
      // A combination reads left to right in any language. The row is turned
      // round, not the direction, so the group's own logical margins (`ms-auto`)
      // still follow the page. A group with its own `dir` follows that.
      className={cn(
        "inline-flex items-center gap-1 [&:dir(rtl):not([dir])]:flex-row-reverse",
        className
      )}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }
