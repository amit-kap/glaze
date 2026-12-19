import type { Meta, StoryObj } from "@storybook/react-vite"
import { Button } from "@amit-kap/glaze/components/button"
import { Field, FieldGroup, FieldLabel } from "@amit-kap/glaze/components/field"
import { Input } from "@amit-kap/glaze/components/input"
import { Label } from "@amit-kap/glaze/components/label"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@amit-kap/glaze/components/popover"

// Stories follow the upstream shadcn/ui (base-nova) Popover examples:
// https://ui.shadcn.com/docs/components/base/popover
const meta = {
  title: "Components/Popover",
  component: Popover,
  subcomponents: {
    PopoverContent,
    PopoverDescription,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
  },
  parameters: {
    docs: {
      description: {
        component: "Displays rich content in a portal, triggered by a button.",
      },
    },
  },
  argTypes: {
    defaultOpen: { control: "boolean" },
    modal: { control: "boolean" },
  },
  render: (args) => (
    <Popover {...args}>
      <PopoverTrigger render={<Button variant="outline" />}>
        Open popover
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="leading-none font-medium">Dimensions</h4>
            <p className="text-body text-muted-foreground">
              Set the dimensions for the layer.
            </p>
          </div>
          <div className="grid gap-2">
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="demo-width">Width</Label>
              <Input
                id="demo-width"
                defaultValue="100%"
                className="col-span-2 h-8"
              />
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="demo-max-width">Max. width</Label>
              <Input
                id="demo-max-width"
                defaultValue="300px"
                className="col-span-2 h-8"
              />
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="demo-height">Height</Label>
              <Input
                id="demo-height"
                defaultValue="25px"
                className="col-span-2 h-8"
              />
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="demo-max-height">Max. height</Label>
              <Input
                id="demo-max-height"
                defaultValue="none"
                className="col-span-2 h-8"
              />
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  ),
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

// --- Basic ----------------------------------------------------------------

export const Default: Story = {}

// Use `PopoverHeader`, `PopoverTitle` and `PopoverDescription` for the text.
export const Basic: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" className="w-fit" />}>
        Open Popover
      </PopoverTrigger>
      <PopoverContent align="start">
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>
            Set the dimensions for the layer.
          </PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  ),
}

// --- Variants -------------------------------------------------------------

export const Align: Story = {
  render: () => (
    <div className="flex gap-6">
      <Popover>
        <PopoverTrigger render={<Button variant="outline" size="xs" />}>
          Start
        </PopoverTrigger>
        <PopoverContent align="start" className="w-40">
          Aligned to start
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button variant="outline" size="xs" />}>
          Center
        </PopoverTrigger>
        <PopoverContent align="center" className="w-40">
          Aligned to center
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button variant="outline" size="xs" />}>
          End
        </PopoverTrigger>
        <PopoverContent align="end" className="w-40">
          Aligned to end
        </PopoverContent>
      </Popover>
    </div>
  ),
}

// `sticky` lets the popup stay where collision moved it instead of following
// the trigger; `collisionPadding` keeps it clear of the edges.
export const Sticky: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="xs" />}>
        Sticky
      </PopoverTrigger>
      <PopoverContent sticky collisionPadding={16} className="w-40">
        Holds its place
      </PopoverContent>
    </Popover>
  ),
}

// --- Compositions ---------------------------------------------------------

export const WithForm: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        Open Popover
      </PopoverTrigger>
      <PopoverContent className="w-64" align="start">
        <PopoverHeader>
          <PopoverTitle>Dimensions</PopoverTitle>
          <PopoverDescription>
            Set the dimensions for the layer.
          </PopoverDescription>
        </PopoverHeader>
        <FieldGroup className="gap-4">
          <Field orientation="horizontal">
            <FieldLabel htmlFor="form-width" className="w-1/2">
              Width
            </FieldLabel>
            <Input id="form-width" defaultValue="100%" />
          </Field>
          <Field orientation="horizontal">
            <FieldLabel htmlFor="form-height" className="w-1/2">
              Height
            </FieldLabel>
            <Input id="form-height" defaultValue="25px" />
          </Field>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  ),
}

// --- On hover -------------------------------------------------------------

// `openOnHover` on the trigger opens it on hover, like a preview card.
// `delay` and `closeDelay` (ms) tune when it opens and closes.
export const OnHover: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={10}
        closeDelay={100}
        render={<Button variant="link" />}
      >
        Hover Here
      </PopoverTrigger>
      <PopoverContent className="flex w-64 flex-col gap-0.5">
        <div className="font-strong">@nextjs</div>
        <div>The React Framework – created and maintained by @vercel.</div>
        <div className="mt-1 text-caption text-muted-foreground">
          Joined December 2021
        </div>
      </PopoverContent>
    </Popover>
  ),
}

const HOVER_SIDES = ["left", "top", "bottom", "right"] as const

export const OnHoverSides: Story = {
  render: () => (
    <div className="flex flex-wrap justify-center gap-2">
      {HOVER_SIDES.map((side) => (
        <Popover key={side}>
          <PopoverTrigger
            openOnHover
            delay={100}
            closeDelay={100}
            render={<Button variant="outline" />}
          >
            {side[0].toUpperCase() + side.slice(1)}
          </PopoverTrigger>
          <PopoverContent side={side}>
            <div className="flex flex-col gap-1">
              <h4 className="font-medium">Popover on hover</h4>
              <p>This popover appears on the {side} side of the trigger.</p>
            </div>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  ),
}
