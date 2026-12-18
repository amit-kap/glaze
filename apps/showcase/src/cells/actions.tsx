import * as React from "react"
import {
  BoldIcon,
  BookmarkIcon,
  CopyIcon,
  ItalicIcon,
  MoreHorizontalIcon,
  ShareIcon,
  StarIcon,
  Trash2Icon,
  UnderlineIcon,
} from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { ButtonGroup } from "@amit-kap/glaze/components/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@amit-kap/glaze/components/dropdown-menu"
import { RevealButton } from "@amit-kap/glaze/components/reveal-button"
import { SegmentedControl } from "@amit-kap/glaze/components/segmented-control"
import { toast } from "@amit-kap/glaze/components/toast"
import { Toggle } from "@amit-kap/glaze/components/toggle"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@amit-kap/glaze/components/toggle-group"

import type { Cell } from "./cell"

function ButtonCell() {
  return (
    <Button
      onClick={() => toast.add({ type: "success", title: "Changes saved" })}
    >
      Save changes
    </Button>
  )
}

function ButtonGroupCell() {
  return (
    <ButtonGroup>
      <Button variant="outline">Archive</Button>
      <Button variant="outline">Report</Button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" size="icon" aria-label="More options" />
          }
        >
          <MoreHorizontalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem>Mark as read</DropdownMenuItem>
          <DropdownMenuItem>Snooze</DropdownMenuItem>
          <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}

function ToggleCell() {
  return (
    <div className="flex items-center gap-2">
      <Toggle defaultPressed>
        <BookmarkIcon className="group-aria-pressed/toggle:fill-foreground" />
        Saved
      </Toggle>
      <Toggle size="icon" aria-label="Favorite">
        <StarIcon className="group-aria-pressed/toggle:fill-foreground" />
      </Toggle>
    </div>
  )
}

function ToggleGroupCell() {
  return (
    <ToggleGroup aria-label="Text style" size="icon" defaultValue={["bold"]}>
      <ToggleGroupItem value="bold" aria-label="Bold">
        <BoldIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic">
        <ItalicIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline">
        <UnderlineIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

function RevealButtonCell() {
  return (
    <div className="flex items-center gap-1">
      <RevealButton variant="outline" label="Share">
        <ShareIcon />
      </RevealButton>
      <RevealButton variant="outline" label="Copy">
        <CopyIcon />
      </RevealButton>
      <RevealButton variant="outline" label="Delete">
        <Trash2Icon />
      </RevealButton>
    </div>
  )
}

function SegmentedControlCell() {
  const [range, setRange] = React.useState("day")
  return (
    <SegmentedControl
      label="Range"
      value={range}
      onValueChange={setRange}
      options={[
        { value: "day", label: "Day" },
        { value: "week", label: "Week" },
        { value: "month", label: "Month" },
      ]}
    />
  )
}

export const actionCells: Cell[] = [
  { id: "button", demo: ButtonCell },
  { id: "button-group", demo: ButtonGroupCell },
  { id: "toggle", demo: ToggleCell },
  { id: "toggle-group", demo: ToggleGroupCell },
  { id: "reveal-button", demo: RevealButtonCell },
  { id: "segmented-control", demo: SegmentedControlCell },
]
