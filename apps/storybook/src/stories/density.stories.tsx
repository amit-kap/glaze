import type { Meta, StoryObj } from "@storybook/react-vite"

import { Button } from "@amit-kap/glaze/components/button"
import { Density } from "@amit-kap/glaze/components/density"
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
import { Input } from "@amit-kap/glaze/components/input"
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
  title: "Components/Density",
  component: Density,
  parameters: {
    docs: {
      description: {
        component:
          'Makes an area compact or comfortable, popups included. A select, menu, popover, dialog or drawer renders on the document body, outside the area that opened it, so a plain `<div data-density="compact">` does not reach it. `Density` sets `data-density` on its element (pass `render` to use your own) and passes the value down through React context, which crosses portals, so every popup opened from inside gets the same density with no props. The nearest `Density` wins, over `PortalContainer` too, and a `data-density` on the popup\'s own content wins over both. A plain `data-density` still works for content that stays in place, and on `<html>` or `<body>`, because popups mount inside them.',
      },
    },
  },
} satisfies Meta<typeof Density>

export default meta
type Story = StoryObj<typeof meta>

const fruit = [
  { value: "apple", label: "Apple" },
  { value: "pear", label: "Pear" },
]

// One of each popup, each with something to measure inside: rows in the select
// and menu, a control in the popover, dialog and drawer.
function Sampler({ name }: { name: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3" data-sampler={name}>
      <Select items={fruit} defaultValue="apple">
        <SelectTrigger aria-label={`${name} select`} className="w-32">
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
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          Menu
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
        </DropdownMenuContent>
      </DropdownMenu>
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          Popover
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Rename</PopoverTitle>
            <PopoverDescription>The input is a control.</PopoverDescription>
          </PopoverHeader>
          <Input aria-label="Name" defaultValue="Untitled" />
        </PopoverContent>
      </Popover>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          Dialog
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Choose a fruit</DialogTitle>
            <DialogDescription>A select inside a dialog.</DialogDescription>
          </DialogHeader>
          <Select items={fruit} defaultValue="apple">
            <SelectTrigger aria-label={`${name} dialog select`}>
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
        </DialogContent>
      </Dialog>
      <Drawer swipeDirection="right">
        <DrawerTrigger render={<Button variant="outline" />}>
          Drawer
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Settings</DrawerTitle>
            <DrawerDescription>The input is a control.</DrawerDescription>
          </DrawerHeader>
          <div className="p-4">
            <Input aria-label="Drawer name" defaultValue="Untitled" />
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

// A compact area on a normal page. Every popup opened from it is compact
// (menu and select rows 24px, controls 28px) with no props on any of them.
export const CompactAreaOnANormalPage: Story = {
  args: { value: "compact" },
  render: () => (
    <div className="flex flex-col gap-3">
      <p className="text-caption text-muted-foreground">
        Normal page. The area below is compact; so are the popups it opens.
      </p>
      <Density
        value="compact"
        className="rounded-container border p-4"
        data-area="compact"
      >
        <Sampler name="Compact" />
      </Density>
    </div>
  ),
}

// The reverse: a comfortable area on a compact page. The outer `Density`
// stands in for the page (on a real page, put `data-density` on `<html>`); the
// nearest one wins, so the popups opened inside are comfortable again.
export const ComfortableAreaOnACompactPage: Story = {
  args: { value: "comfortable" },
  render: () => (
    <Density value="compact" className="flex flex-col gap-3">
      <p className="text-caption text-muted-foreground">
        Compact page. The area below is comfortable; so are its popups.
      </p>
      <Density
        value="comfortable"
        className="rounded-container border p-4"
        data-area="comfortable"
      >
        <Sampler name="Comfortable" />
      </Density>
    </Density>
  ),
}
