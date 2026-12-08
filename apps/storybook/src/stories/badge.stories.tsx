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

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="ghost">Ghost</Badge>
    </div>
  ),
}

// Glaze-only: `variant="quiet"` and `size="sm"`.
export const Quiet: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'For card metadata such as type labels and status. `variant="quiet"` has no fill or border, `size="sm"` is 16px tall (`default` is 20px); use them together beside a title.',
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-3 text-body">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="quiet">Quiet</Badge>
        <Badge variant="quiet" size="sm">
          Quiet small
        </Badge>
        <Badge variant="quiet" size="sm">
          <BookmarkIcon data-icon="inline-start" />
          With icon
        </Badge>
        <Badge variant="quiet" size="sm" render={<a href="#link" />}>
          As link
        </Badge>
        <Badge variant="secondary" size="sm">
          Secondary small
        </Badge>
        <Badge variant="outline" size="sm">
          Outline small
        </Badge>
      </div>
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
    </div>
  ),
}

// Glaze-only: replaces upstream's "Custom Colors", which hard-codes Tailwind
// palette classes instead of theme tokens.
export const Severity: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Severity scale from red to green: `variant="critical" | "high" | "medium" | "low"`, using the severity tokens.',
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge variant="critical">Critical</Badge>
      <Badge variant="high">High</Badge>
      <Badge variant="medium">Medium</Badge>
      <Badge variant="low">Low</Badge>
    </div>
  ),
}

// --- Compositions ---------------------------------------------------------

export const Feedback: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A result: `variant="success" | "warning"`, with `destructive` for an error. Uses the `--success` and `--warning` tokens.',
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge variant="success">Saved</Badge>
      <Badge variant="warning">Unsaved changes</Badge>
      <Badge variant="destructive">Failed</Badge>
    </div>
  ),
}

export const WorkStates: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`variant="status"` takes its hue from the nearest `data-status`: `neutral`, `info`, `progress`, `done`, `attention` or `error`. The `status-surface` utility washes a container in the same hue (mixed in oklab), as for a board column.',
      },
    },
  },
  render: () => (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {(
        [
          ["neutral", "Inbox"],
          ["info", "Open"],
          ["progress", "In progress"],
          ["done", "Done"],
          ["attention", "Needs input"],
          ["error", "Failed"],
        ] as const
      ).map(([status, label]) => (
        <div
          key={status}
          data-status={status}
          className="flex flex-col items-start gap-2 rounded-container border status-surface p-3"
        >
          <Badge variant="status">{label}</Badge>
          <span className="text-caption text-muted-foreground">
            data-status="{status}"
          </span>
        </div>
      ))}
    </div>
  ),
}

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
