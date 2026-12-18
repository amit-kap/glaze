import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  ArchiveIcon,
  ArrowLeftIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  CalendarPlusIcon,
  CircleFadingArrowUpIcon,
  ClockIcon,
  GitBranchIcon,
  GitForkIcon,
  ListFilterIcon,
  MailCheckIcon,
  MoreHorizontalIcon,
  TagIcon,
  Trash2Icon,
} from "lucide-react"
import { Button, buttonVariants } from "@amit-kap/glaze/components/button"
import { ButtonGroup } from "@amit-kap/glaze/components/button-group"
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@amit-kap/glaze/components/combobox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@amit-kap/glaze/components/dropdown-menu"
import { Input } from "@amit-kap/glaze/components/input"
import { NumberField } from "@amit-kap/glaze/components/number-field"
import { SegmentedControl } from "@amit-kap/glaze/components/segmented-control"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amit-kap/glaze/components/select"
import { Spinner } from "@amit-kap/glaze/components/spinner"
import { Tabs, TabsList, TabsTrigger } from "@amit-kap/glaze/components/tabs"
import { Toggle } from "@amit-kap/glaze/components/toggle"

// Stories follow the upstream shadcn/ui (base-nova) Button examples:
// https://ui.shadcn.com/docs/components/base/button
const meta = {
  title: "Components/Button",
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          'Displays a button or a component that looks like a button. Mark icons with `data-icon="inline-start"` or `data-icon="inline-end"` so the padding adjusts. Use `buttonVariants` to style a link or another element as a button.',
      },
    },
  },
  args: { children: "Button" },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "outline",
        "secondary",
        "ghost",
        "destructive",
        "link",
      ],
    },
    size: {
      control: "select",
      options: ["default", "xs", "lg", "icon", "icon-xs", "icon-lg"],
    },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

// --- Basic ----------------------------------------------------------------

export const Default: Story = {}

// --- Variants -------------------------------------------------------------

export const Outline: Story = {
  args: { variant: "outline", children: "Outline" },
}

export const Secondary: Story = {
  args: { variant: "secondary", children: "Secondary" },
}

export const Ghost: Story = {
  args: { variant: "ghost", children: "Ghost" },
}

// The ghost hover is a little of the text colour over the surface, so it reads
// on all of them (`--hover-fill`).
export const GhostOnSurfaces: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      {(
        [
          ["Background", "bg-background"],
          ["Card", "bg-card"],
          ["Sidebar", "bg-sidebar"],
          ["Popover", "bg-popover"],
          ["Muted", "bg-muted"],
        ] as const
      ).map(([name, surface]) => (
        <div
          key={name}
          className={`flex flex-col items-start gap-1 rounded-container border p-2 ${surface}`}
        >
          <Button variant="ghost" data-surface={name}>
            {name}
          </Button>
          <Button variant="ghost" aria-expanded="true">
            Expanded
          </Button>
        </div>
      ))}
    </div>
  ),
}

export const Destructive: Story = {
  args: { variant: "destructive", children: "Destructive" },
}

export const Link: Story = {
  args: { variant: "link", children: "Link" },
}

// --- Sizes ----------------------------------------------------------------

// Text size paired with its icon counterpart.
const sizePairs = [
  { size: "xs", iconSize: "icon-xs", label: "Extra Small" },
  { size: "default", iconSize: "icon", label: "Default" },
  { size: "lg", iconSize: "icon-lg", label: "Large" },
] as const

export const Size: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-8 sm:flex-row">
      {sizePairs.map(({ size, iconSize, label }) => (
        <div key={size} className="flex items-start gap-2">
          <Button size={size} variant="outline">
            {label}
          </Button>
          <Button size={iconSize} aria-label="Submit" variant="outline">
            <ArrowUpRightIcon />
          </Button>
        </div>
      ))}
    </div>
  ),
}

// Every control takes the same three sizes, so a row of them lines up: `xs`
// 24px, `default` 32px and `lg` 40px (24, 28 and 36px in compact density).
// Tabs and SegmentedControl are as tall as the control, with the tabs inside
// smaller by their padding.
const alignedItems = [
  { value: "one", label: "One" },
  { value: "two", label: "Two" },
]

export const AlignedSizes: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex flex-col gap-4">
      {(["xs", "default", "lg"] as const).map((size) => (
        <div
          key={size}
          data-testid={`aligned-${size}`}
          className="flex flex-wrap items-center gap-3"
        >
          <Button size={size} variant="outline">
            Button
          </Button>
          <Input size={size} className="w-32" placeholder="Input" />
          <Select items={alignedItems} defaultValue="one">
            <SelectTrigger size={size} className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {alignedItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Combobox items={alignedItems.map((item) => item.label)}>
            <ComboboxInput
              size={size}
              className="w-32"
              placeholder="Combobox"
            />
            <ComboboxContent>
              <ComboboxList>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <Tabs defaultValue="one">
            <TabsList size={size}>
              <TabsTrigger value="one">One</TabsTrigger>
              <TabsTrigger value="two">Two</TabsTrigger>
            </TabsList>
          </Tabs>
          <SegmentedControl
            size={size}
            label="Choice"
            value="one"
            onValueChange={() => {}}
            options={alignedItems}
          />
          <div className="w-24">
            <NumberField
              size={size}
              aria-label="Number"
              label="W"
              value={120}
              onValueChange={() => {}}
            />
          </div>
          <Toggle size={size} variant="outline">
            Toggle
          </Toggle>
        </div>
      ))}
    </div>
  ),
}

export const Icon: Story = {
  render: () => (
    <Button variant="outline" size="icon" aria-label="Upgrade">
      <CircleFadingArrowUpIcon />
    </Button>
  ),
}

export const Rounded: Story = {
  render: () => (
    <div className="flex gap-2">
      <Button className="rounded-pill">Get Started</Button>
      <Button
        variant="outline"
        size="icon"
        className="rounded-pill"
        aria-label="Submit"
      >
        <ArrowUpIcon />
      </Button>
    </div>
  ),
}

// --- States ---------------------------------------------------------------

export const Disabled: Story = {
  args: { disabled: true },
}

export const Loading: Story = {
  render: () => (
    <div className="flex gap-2">
      <Button variant="outline" disabled>
        <Spinner data-icon="inline-start" />
        Generating
      </Button>
      <Button variant="secondary" disabled>
        Downloading
        <Spinner data-icon="inline-end" />
      </Button>
    </div>
  ),
}

// --- Compositions ---------------------------------------------------------

export const WithIcon: Story = {
  render: () => (
    <div className="flex gap-2">
      <Button variant="outline">
        <GitBranchIcon data-icon="inline-start" /> New Branch
      </Button>
      <Button variant="outline">
        Fork
        <GitForkIcon data-icon="inline-end" />
      </Button>
    </div>
  ),
}

// The trailing "more" dropdown of the button group.
function MoreOptionsMenu() {
  const [label, setLabel] = React.useState("personal")

  return (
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
          <DropdownMenuItem>
            <MailCheckIcon />
            Mark as Read
          </DropdownMenuItem>
          <DropdownMenuItem>
            <ArchiveIcon />
            Archive
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <ClockIcon />
            Snooze
          </DropdownMenuItem>
          <DropdownMenuItem>
            <CalendarPlusIcon />
            Add to Calendar
          </DropdownMenuItem>
          <DropdownMenuItem>
            <ListFilterIcon />
            Add to List
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <TagIcon />
              Label As...
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup value={label} onValueChange={setLabel}>
                <DropdownMenuRadioItem value="personal">
                  Personal
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="work">Work</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="other">
                  Other
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem variant="destructive">
            <Trash2Icon />
            Trash
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export const WithButtonGroup: Story = {
  render: () => (
    <ButtonGroup>
      <ButtonGroup className="hidden sm:flex">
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
        <MoreOptionsMenu />
      </ButtonGroup>
    </ButtonGroup>
  ),
}

export const AsLink: Story = {
  render: () => (
    <a
      href="#"
      className={buttonVariants({ variant: "secondary", size: "xs" })}
    >
      Login
    </a>
  ),
}
