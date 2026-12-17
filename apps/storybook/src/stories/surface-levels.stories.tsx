import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"

import { Button } from "@amit-kap/glaze/components/button"
import { Density } from "@amit-kap/glaze/components/density"
import { PortalContainer } from "@amit-kap/glaze/components/portal-container"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@amit-kap/glaze/components/combobox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@amit-kap/glaze/components/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@amit-kap/glaze/components/drawer"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@amit-kap/glaze/components/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@amit-kap/glaze/components/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amit-kap/glaze/components/select"

const meta = {
  title: "Components/Surface Levels",
  parameters: {
    docs: {
      description: {
        component:
          "Surfaces have four levels, each one `--surface-step` of lightness above the one it opens from: the page, a card, dialog or drawer, a popup (popover, select, combobox, menus, navigation menu), and a popup opened from a popup (a sub-menu, a select inside a popover). A popup is level 2 wherever it opens from, and a dialog or drawer is always level 1, even when it is opened from a menu. The level passes through React context, because a popup renders on the body, outside whatever opened it, so no popup takes a prop. `--popover` is the colour of the level a part sits on, so `bg-popover` inside a popup matches it. Dark Nova steps 0.04 (card .205, popup .245, popup in a popup .285); light Nova steps 0, so light looks as it always did.",
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const fruit = [
  { value: "apple", label: "Apple" },
  { value: "pear", label: "Pear" },
]
const frameworks = ["Next.js", "Remix", "Astro"]

function FruitSelect({ label }: { label: string }) {
  return (
    <Select items={fruit} defaultValue="apple">
      <SelectTrigger aria-label={label} className="w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {fruit.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

// One of each popup, each named after where it sits ("Page", "Dialog"), so a
// test can open them one by one. The popover holds a select, a popup opened
// from a popup.
function Popups({
  where,
  onOpenDialog,
}: {
  where: string
  onOpenDialog?: () => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" data-where={where}>
      <FruitSelect label={`${where} select`} />
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          {where} menu
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>New file</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Share</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Email</DropdownMenuItem>
              <DropdownMenuItem>Link</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          {onOpenDialog && (
            <DropdownMenuItem onClick={onOpenDialog}>
              Open dialog
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <Combobox items={frameworks}>
        <ComboboxInput
          aria-label={`${where} combobox`}
          placeholder="Framework"
          className="w-36"
        />
        <ComboboxContent>
          <ComboboxEmpty>No items found.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          {where} popover
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Pick a fruit</PopoverTitle>
            <PopoverDescription>A select inside a popover.</PopoverDescription>
          </PopoverHeader>
          <FruitSelect label={`${where} popover select`} />
        </PopoverContent>
      </Popover>
    </div>
  )
}

// The page, a dialog on it, and a dialog opened from a menu. Open any popup:
// in dark mode each is lighter than what it opens from, a sub-menu lighter
// still, and a dialog opened from a menu starts again at the card.
export const Nesting: Story = {
  render: function Render() {
    const [fromMenu, setFromMenu] = React.useState(false)
    return (
      <div className="flex flex-col gap-4">
        <Popups where="Page" onOpenDialog={() => setFromMenu(true)} />
        <Dialog>
          <DialogTrigger
            render={<Button variant="outline" className="w-fit" />}
          >
            Open dialog
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Nesting</DialogTitle>
              <DialogDescription>
                The dialog is the card; every popup opened from it is a step
                lighter in dark mode.
              </DialogDescription>
            </DialogHeader>
            <Popups where="Dialog" />
          </DialogContent>
        </Dialog>
        <Dialog open={fromMenu} onOpenChange={setFromMenu}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Opened from a menu</DialogTitle>
              <DialogDescription>
                A dialog sits over an overlay, so it is the card again, not a
                popup level.
              </DialogDescription>
            </DialogHeader>
            <Popups where="Menu dialog" />
          </DialogContent>
        </Dialog>
      </div>
    )
  },
}

// A drawer is a card too: popups opened from it are one step lighter.
export const InADrawer: Story = {
  render: () => (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button variant="outline" />}>
        Open drawer
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Settings</DrawerTitle>
          <DrawerDescription>
            Popups opened from a drawer are lighter than it in dark mode.
          </DrawerDescription>
        </DrawerHeader>
        <div className="p-4">
          <Popups where="Drawer" />
        </div>
      </DrawerContent>
    </Drawer>
  ),
}

// A dark region on a light page, with its popups mounted inside it by
// `PortalContainer` and compact by `Density`. The levels still step from the
// region's own card, and the sub-menu is one step above its menu.
export const InsideARegion: Story = {
  render: function Render() {
    const [region, setRegion] = React.useState<HTMLElement | null>(null)
    return (
      <div
        ref={setRegion}
        data-region
        className="dark relative flex h-80 w-full min-w-96 items-start justify-center overflow-hidden rounded-container bg-background p-4 text-foreground [contain:layout]"
      >
        <PortalContainer container={region}>
          <Density value="compact">
            <Popups where="Region" />
          </Density>
        </PortalContainer>
      </div>
    )
  },
}
