import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  CopyIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SearchIcon,
  ShareIcon,
  Trash2Icon,
} from "lucide-react"

import { Badge } from "@amit-kap/glaze/components/badge"
import { Button } from "@amit-kap/glaze/components/button"
import { ButtonGroup } from "@amit-kap/glaze/components/button-group"
import { RevealButton } from "@amit-kap/glaze/components/reveal-button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@amit-kap/glaze/components/dropdown-menu"
import { toast } from "@amit-kap/glaze/components/toast"

import { Row } from "./layout"

// Stories: Default…Link (variants), Size, Loading.
/** `icons: false` leaves out the row of icon buttons. */
export function ButtonDemo({ icons = true }: { icons?: boolean } = {}) {
  return (
    <div className="flex flex-col items-center gap-6">
      <Row>
        <Button onClick={() => toast.add({ type: "success", title: "Saved" })}>
          Button
        </Button>
        <Button variant="outline">Outline</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
      </Row>
      {icons && (
        <Row>
          {(["icon-xs", "icon", "icon-lg"] as const).map((size) => (
            <Button
              key={size}
              size={size}
              variant="outline"
              aria-label="Submit"
            >
              <ArrowUpRightIcon />
            </Button>
          ))}
        </Row>
      )}
    </div>
  )
}

// Stories: Variants, Sizes, IconEnd, InToolbar.
export function RevealButtonDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <Row>
        <RevealButton variant="default" label="Create">
          <PlusIcon />
        </RevealButton>
        <RevealButton variant="outline" label="Search">
          <SearchIcon />
        </RevealButton>
        <RevealButton variant="secondary" label="Copy">
          <CopyIcon />
        </RevealButton>
        <RevealButton variant="ghost" label="Share">
          <ShareIcon />
        </RevealButton>
        <RevealButton variant="destructive" label="Delete">
          <Trash2Icon />
        </RevealButton>
      </Row>
      <Row>
        {(["xs", "default", "lg"] as const).map((size) => (
          <RevealButton key={size} variant="outline" size={size} label={size}>
            <SearchIcon />
          </RevealButton>
        ))}
      </Row>
      <Row>
        <RevealButton variant="outline" iconSide="end" label="Search">
          <SearchIcon />
        </RevealButton>
        <RevealButton variant="outline" iconSide="end" label="Copy">
          <CopyIcon />
        </RevealButton>
      </Row>
    </div>
  )
}

// Stories: Default.
export function ButtonGroupDemo() {
  return (
    <ButtonGroup className="flex-wrap justify-center">
      <ButtonGroup>
        <Button variant="outline" size="icon" aria-label="Go Back">
          <ArrowLeftIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">Archive</Button>
        <Button variant="outline">Report</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">Snooze</Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="outline" size="icon" aria-label="More Options" />
            }
          >
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuGroup>
              <DropdownMenuItem>Mark as Read</DropdownMenuItem>
              <DropdownMenuItem>Archive</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>Snooze</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
    </ButtonGroup>
  )
}

// Stories: Variants, Severity.
export function BadgeDemo() {
  return (
    <div className="flex flex-col items-center gap-3">
      <Row>
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="ghost">Ghost</Badge>
      </Row>
      <Row>
        <Badge variant="critical">Critical</Badge>
        <Badge variant="high">High</Badge>
        <Badge variant="medium">Medium</Badge>
        <Badge variant="low">Low</Badge>
      </Row>
    </div>
  )
}
