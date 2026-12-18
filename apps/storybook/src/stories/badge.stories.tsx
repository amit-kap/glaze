import type { Meta, StoryObj } from "@storybook/react-vite"
import { ArrowUpRightIcon, BadgeCheckIcon, BookmarkIcon } from "lucide-react"
import { Badge } from "@amit-kap/glaze/components/badge"
import { Spinner } from "@amit-kap/glaze/components/spinner"

// Stories follow the upstream shadcn/ui (base-nova) Badge examples:
// https://ui.shadcn.com/docs/components/base/badge
const meta = {
  title: "Components/Badge",
  component: Badge,
  parameters: {
    docs: {
      description: {
        component:
          'Displays a badge or a component that looks like a badge. Mark icons with `data-icon="inline-start"` or `data-icon="inline-end"` so the padding adjusts. Use the `render` prop to render it as a link.',
      },
    },
  },
  args: { children: "Badge" },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "secondary",
        "destructive",
        "outline",
        "ghost",
        "link",
        "quiet",
        "critical",
        "high",
        "medium",
        "low",
        "success",
        "warning",
        "status",
      ],
    },
    size: { control: "inline-radio", options: ["default", "sm"] },
  },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

// --- Basic ----------------------------------------------------------------

export const Default: Story = {}

// --- Variants -------------------------------------------------------------

export const Secondary: Story = {
  args: { variant: "secondary", children: "Secondary" },
}

export const Destructive: Story = {
  args: { variant: "destructive", children: "Destructive" },
}

export const Outline: Story = {
  args: { variant: "outline", children: "Outline" },
}

export const Ghost: Story = {
  args: { variant: "ghost", children: "Ghost" },
}

// Glaze-only: no fill or border.
export const Quiet: Story = {
  args: { variant: "quiet", children: "Quiet" },
}

// Glaze-only: `size="sm"` is 16px tall, `default` is 20px.
export const SizeSmall: Story = {
  args: { variant: "secondary", size: "sm", children: "Badge" },
}

export const SizeDefault: Story = {
  args: { variant: "secondary", children: "Badge" },
}

export const InCard: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-1 rounded-container border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-strong">Fix login redirect</span>
        <Badge variant="quiet" size="sm">
          Bug
        </Badge>
      </div>
      <span className="text-caption text-muted-foreground">
        Updated 2 hours ago
      </span>
    </div>
  ),
}

// Glaze-only: replaces upstream's "Custom Colors", which hard-codes Tailwind
// palette classes instead of theme tokens.
export const Critical: Story = {
  args: { variant: "critical", children: "Critical" },
}

export const High: Story = {
  args: { variant: "high", children: "High" },
}

export const Medium: Story = {
  args: { variant: "medium", children: "Medium" },
}

export const Low: Story = {
  args: { variant: "low", children: "Low" },
}

// --- Compositions ---------------------------------------------------------

export const Success: Story = {
  args: { variant: "success", children: "Saved" },
}

export const Warning: Story = {
  args: { variant: "warning", children: "Unsaved changes" },
}

// `variant="status"` takes its hue from the nearest `data-status`, and the
// `status-surface` utility washes a container in the same hue.
const statusStory = (status: string, label: string): Story => ({
  render: () => (
    <div
      data-status={status}
      className="rounded-container border status-surface p-4"
    >
      <Badge variant="status">{label}</Badge>
    </div>
  ),
})

export const StatusNeutral: Story = statusStory("neutral", "Inbox")

export const StatusInfo: Story = statusStory("info", "Open")

export const StatusProgress: Story = statusStory("progress", "In progress")

export const StatusDone: Story = statusStory("done", "Done")

export const StatusAttention: Story = statusStory("attention", "Needs input")

export const StatusError: Story = statusStory("error", "Failed")

export const WithIcon: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge variant="secondary">
        <BadgeCheckIcon data-icon="inline-start" />
        Verified
      </Badge>
      <Badge variant="outline">
        Bookmark
        <BookmarkIcon data-icon="inline-end" />
      </Badge>
    </div>
  ),
}

export const WithSpinner: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge variant="destructive">
        <Spinner data-icon="inline-start" />
        Deleting
      </Badge>
      <Badge variant="secondary">
        Generating
        <Spinner data-icon="inline-end" />
      </Badge>
    </div>
  ),
}

export const AsLink: Story = {
  render: () => (
    <Badge render={<a href="#link" />}>
      Open Link <ArrowUpRightIcon data-icon="inline-end" />
    </Badge>
  ),
}
