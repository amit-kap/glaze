import type { Meta, StoryObj } from "@storybook/react-vite"
import { BoldIcon, BookmarkIcon, ItalicIcon } from "lucide-react"
import { Toggle } from "@amit-kap/glaze/components/toggle"

// Stories follow the upstream shadcn/ui (base-nova) Toggle examples:
// https://ui.shadcn.com/docs/components/base/toggle
const meta = {
  title: "Components/Toggle",
  component: Toggle,
  parameters: {
    docs: {
      description: {
        component: "A two-state button that can be either on or off.",
      },
    },
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["default", "outline"] },
    size: { control: "inline-radio", options: ["xs", "default", "lg"] },
    disabled: { control: "boolean" },
    defaultPressed: { control: "boolean" },
  },
  args: { "aria-label": "Toggle bookmark", size: "xs", variant: "outline" },
  render: (args) => (
    <Toggle {...args}>
      <BookmarkIcon className="group-aria-pressed/toggle:fill-foreground" />
      Bookmark
    </Toggle>
  ),
} satisfies Meta<typeof Toggle>

export default meta
type Story = StoryObj<typeof meta>

// --- Basic ----------------------------------------------------------------

export const Default: Story = {}

export const Pressed: Story = {
  args: { defaultPressed: true },
}

// --- Variants -------------------------------------------------------------

export const Outline: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" aria-label="Toggle italic">
        <ItalicIcon />
        Italic
      </Toggle>
      <Toggle variant="outline" aria-label="Toggle bold">
        <BoldIcon />
        Bold
      </Toggle>
    </div>
  ),
}

// --- Sizes ----------------------------------------------------------------

export const SizeExtraSmall: Story = {
  render: () => (
    <Toggle variant="outline" size="xs">
      Italic
    </Toggle>
  ),
}

export const SizeDefault: Story = {
  render: () => (
    <Toggle variant="outline" size="default">
      Italic
    </Toggle>
  ),
}

export const SizeLarge: Story = {
  render: () => (
    <Toggle variant="outline" size="lg">
      Italic
    </Toggle>
  ),
}

// `icon` sizes make a square toggle for one icon, like Button's.
export const IconExtraSmall: Story = {
  render: () => (
    <Toggle variant="outline" size="icon-xs" aria-label="Toggle bold">
      <BoldIcon />
    </Toggle>
  ),
}

export const IconDefault: Story = {
  render: () => (
    <Toggle variant="outline" size="icon" aria-label="Toggle bold">
      <BoldIcon />
    </Toggle>
  ),
}

export const IconLarge: Story = {
  render: () => (
    <Toggle variant="outline" size="icon-lg" aria-label="Toggle bold">
      <BoldIcon />
    </Toggle>
  ),
}

// --- States ---------------------------------------------------------------

export const Disabled: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle aria-label="Toggle disabled" disabled>
        Disabled
      </Toggle>
      <Toggle variant="outline" aria-label="Toggle disabled outline" disabled>
        Disabled
      </Toggle>
    </div>
  ),
}

// --- Compositions ---------------------------------------------------------

export const WithText: Story = {
  render: () => (
    <Toggle aria-label="Toggle italic">
      <ItalicIcon />
      Italic
    </Toggle>
  ),
}
