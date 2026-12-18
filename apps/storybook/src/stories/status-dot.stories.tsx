import type { Meta, StoryObj } from "@storybook/react-vite"

import { StatusDot } from "@amit-kap/glaze/components/status-dot"

const meta = {
  title: "Custom/StatusDot",
  component: StatusDot,
  parameters: {
    docs: {
      description: {
        component:
          "A small state indicator beside a line of text: `active` (solid), `busy` (solid, pulses), `paused` (half filled), `waiting` (hollow), `off` or `error`. Paused and waiting are never solid and never pulse, so they differ from active by shape as well as hue. Decorative unless given a `label`; leave the label out when the text beside it already names the state.",
      },
    },
  },
  argTypes: {
    state: {
      control: "inline-radio",
      options: ["active", "busy", "paused", "waiting", "off", "error"],
    },
  },
  args: { state: "active" },
} satisfies Meta<typeof StatusDot>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Active: Story = {
  args: { state: "active" },
}

export const Busy: Story = {
  args: { state: "busy" },
}

export const Paused: Story = {
  args: { state: "paused" },
}

export const Waiting: Story = {
  args: { state: "waiting" },
}

export const Off: Story = {
  args: { state: "off" },
}

export const Error: Story = {
  args: { state: "error" },
}
