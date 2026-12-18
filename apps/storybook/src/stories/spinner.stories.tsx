import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ArrowUpIcon, LoaderIcon } from "lucide-react"
import { Badge } from "@amit-kap/glaze/components/badge"
import { Button } from "@amit-kap/glaze/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@amit-kap/glaze/components/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
} from "@amit-kap/glaze/components/input-group"
import {
  Item,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@amit-kap/glaze/components/item"
import { Spinner } from "@amit-kap/glaze/components/spinner"
import { cn } from "@amit-kap/glaze/lib/utils"

// Stories follow the upstream shadcn/ui (base-nova) Spinner examples:
// https://ui.shadcn.com/docs/components/base/spinner
// Upstream's `[--radius:…]` overrides are dropped; Glaze has its own radius
// tokens.
const meta = {
  title: "Components/Spinner",
  component: Spinner,
  parameters: {
    docs: {
      description: {
        component:
          "An indicator that can be used to show a loading state. Size it with `size-*` classes.",
      },
    },
  },
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

// --- Basic ----------------------------------------------------------------

export const Default: Story = {
  render: (args) => (
    <div className="flex w-xs flex-col gap-4">
      <Item variant="muted">
        <ItemMedia>
          <Spinner {...args} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle className="line-clamp-1">Processing payment...</ItemTitle>
        </ItemContent>
        <ItemContent className="flex-none justify-end">
          <span className="text-body tabular-nums">$100.00</span>
        </ItemContent>
      </Item>
    </div>
  ),
}

// --- Sizes ----------------------------------------------------------------

export const Size12: Story = { render: () => <Spinner className="size-3" /> }

export const Size16: Story = { render: () => <Spinner className="size-4" /> }

export const Size24: Story = { render: () => <Spinner className="size-6" /> }

export const Size32: Story = { render: () => <Spinner className="size-8" /> }

// --- Label and delay ------------------------------------------------------

// `label` names the spinner for assistive tech; it defaults to "Loading".
export const Label: Story = {
  render: () => <Spinner label="Placing image" />,
}

// `delayed` adds the spinner to the page only after `--delay-loading` (150ms),
// so a quick action never flashes or announces one. The `useLoadingDelay` hook
// does the same for any loading mark. Press the button to mount a fresh spinner.
export const Delayed: Story = {
  render: () => {
    const [run, setRun] = React.useState(0)
    return (
      <div className="flex items-center gap-4">
        <Button size="xs" variant="outline" onClick={() => setRun(run + 1)}>
          Show again
        </Button>
        <Spinner key={run} delayed label="Saving" />
      </div>
    )
  },
}

// --- Variants -------------------------------------------------------------

function CustomSpinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <LoaderIcon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-loop-spin", className)}
      {...props}
    />
  )
}

// Build your own spinner from any icon with `animate-loop-spin`.
export const Customization: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <CustomSpinner />
    </div>
  ),
}

// --- Compositions ---------------------------------------------------------

export const InButton: Story = {
  render: () => (
    <div className="flex flex-col items-center gap-4">
      <Button disabled size="xs">
        <Spinner data-icon="inline-start" />
        Loading...
      </Button>
      <Button variant="outline" disabled size="xs">
        <Spinner data-icon="inline-start" />
        Please wait
      </Button>
      <Button variant="secondary" disabled size="xs">
        <Spinner data-icon="inline-start" />
        Processing
      </Button>
    </div>
  ),
}

export const InBadge: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Badge>
        <Spinner data-icon="inline-start" />
        Syncing
      </Badge>
      <Badge variant="secondary">
        <Spinner data-icon="inline-start" />
        Updating
      </Badge>
      <Badge variant="outline">
        <Spinner data-icon="inline-start" />
        Processing
      </Badge>
    </div>
  ),
}

export const InInputGroup: Story = {
  render: () => (
    <div className="flex w-md flex-col gap-4">
      <InputGroup>
        <InputGroupInput
          placeholder="Send a message..."
          aria-label="Message"
          disabled
        />
        <InputGroupAddon align="inline-end">
          <Spinner />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea
          placeholder="Send a message..."
          aria-label="Message"
          disabled
        />
        <InputGroupAddon align="block-end">
          <Spinner /> Validating...
          <InputGroupButton className="ms-auto" variant="default">
            <ArrowUpIcon />
            <span className="sr-only">Send</span>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
}

export const InEmpty: Story = {
  render: () => (
    <Empty className="w-xl">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Spinner />
        </EmptyMedia>
        <EmptyTitle>Processing your request</EmptyTitle>
        <EmptyDescription>
          Please wait while we process your request. Do not refresh the page.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="xs">
          Cancel
        </Button>
      </EmptyContent>
    </Empty>
  ),
}
