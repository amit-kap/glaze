import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  CopyIcon,
  DownloadIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  ShareIcon,
  Trash2Icon,
} from "lucide-react"

import { RevealButton } from "@amit-kap/glaze/components/reveal-button"

const meta = {
  title: "Custom/RevealButton",
  component: RevealButton,
  parameters: {
    docs: {
      description: {
        component:
          "A square icon button that opens sideways on hover or keyboard focus to reveal its label, then folds back. The label is also the button's accessible name, so no `aria-label` is needed. `iconSide=\"end\"` reveals the label to the icon's other side. Use for dense toolbars and action rows where icons alone would be cryptic.",
      },
    },
  },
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
      control: "inline-radio",
      options: ["xs", "default", "lg"],
    },
    iconSide: {
      control: "inline-radio",
      options: ["start", "end"],
    },
    label: { control: "text" },
  },
} satisfies Meta<typeof RevealButton>

export default meta
type Story = StoryObj<typeof meta>

// --- Basic ----------------------------------------------------------------

export const Default: Story = {
  args: { label: "Create" },
  render: (args) => (
    <RevealButton {...args}>
      <PlusIcon />
    </RevealButton>
  ),
}

// --- Variants and sizes ----------------------------------------------------

export const Primary: Story = {
  args: { variant: "default", label: "Create", children: <PlusIcon /> },
}

export const Outline: Story = {
  args: { variant: "outline", label: "Search", children: <SearchIcon /> },
}

export const Secondary: Story = {
  args: { variant: "secondary", label: "Copy", children: <CopyIcon /> },
}

export const Ghost: Story = {
  args: { variant: "ghost", label: "Share", children: <ShareIcon /> },
}

export const Destructive: Story = {
  args: { variant: "destructive", label: "Delete", children: <Trash2Icon /> },
}

export const SizeExtraSmall: Story = {
  args: {
    variant: "outline",
    size: "xs",
    label: "Settings",
    children: <SettingsIcon />,
  },
}

export const SizeDefault: Story = {
  args: {
    variant: "outline",
    size: "default",
    label: "Settings",
    children: <SettingsIcon />,
  },
}

export const SizeLarge: Story = {
  args: {
    variant: "outline",
    size: "lg",
    label: "Settings",
    children: <SettingsIcon />,
  },
}

// The label reveals to the icon's side and pushes it outward.
export const IconEnd: Story = {
  args: {
    variant: "outline",
    iconSide: "end",
    label: "Search",
    children: <SearchIcon />,
  },
}

// --- Compositions ----------------------------------------------------------

// A toolbar row: the icons stay compact until each is hovered or focused.
export const InToolbar: Story = {
  args: { label: "Action" },
  render: () => (
    <div className="flex items-center gap-1 rounded-container border bg-popover p-1.5 shadow-floating">
      <RevealButton variant="ghost" size="xs" label="Edit">
        <PencilIcon />
      </RevealButton>
      <RevealButton variant="ghost" size="xs" label="Copy">
        <CopyIcon />
      </RevealButton>
      <RevealButton variant="ghost" size="xs" label="Download">
        <DownloadIcon />
      </RevealButton>
      <RevealButton variant="ghost" size="xs" label="Delete">
        <Trash2Icon />
      </RevealButton>
    </div>
  ),
}
