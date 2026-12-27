import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { MoveHorizontalIcon, RotateCcwIcon } from "lucide-react"

import { NumberField } from "@amit-kap/glaze/components/number-field"
import { Button } from "@amit-kap/glaze/components/button"

const meta = {
  title: "Custom/NumberField",
  component: NumberField,
  parameters: {
    docs: {
      description: {
        component:
          "A number that is typed, stepped with the arrow keys (Shift for the large step, Alt for the small one) or scrubbed by dragging its label. Made for dense property panels. A typed value is reported once, on Enter or blur; Escape puts the old value back; `onValueCommitted` marks the end of a scrub or step.",
      },
    },
  },
  args: { value: 120, onValueChange: () => {}, "aria-label": "X position" },
} satisfies Meta<typeof NumberField>

export default meta
type Story = StoryObj<typeof meta>

function Controlled(props: React.ComponentProps<typeof NumberField>) {
  const [value, setValue] = useState(props.value)
  return (
    <div className="w-40">
      <NumberField {...props} value={value} onValueChange={setValue} />
    </div>
  )
}

export const Default: Story = {
  render: () => (
    <Controlled
      aria-label="X position"
      label="X"
      value={120}
      onValueChange={() => {}}
    />
  ),
}

export const Unit: Story = {
  render: () => (
    <Controlled
      aria-label="Opacity"
      unit="%"
      min={0}
      max={100}
      value={80}
      onValueChange={() => {}}
    />
  ),
}

export const IconLabel: Story = {
  render: () => (
    <Controlled
      aria-label="Gap"
      label={<MoveHorizontalIcon />}
      min={0}
      value={12}
      onValueChange={() => {}}
    />
  ),
}

export const Mixed: Story = {
  render: () => (
    <Controlled
      aria-label="Width"
      label="W"
      value={null}
      placeholder="Mixed"
      onValueChange={() => {}}
    />
  ),
}

export const Disabled: Story = {
  render: () => (
    <Controlled
      aria-label="Y position"
      label="Y"
      value={64}
      disabled
      onValueChange={() => {}}
    />
  ),
}

// The same three heights as Button, Input and Select; `xs` is for side panels.
const sizeStory = (size: "xs" | "default" | "lg"): Story => ({
  render: () => (
    <Controlled
      aria-label="Width"
      label="W"
      size={size}
      value={120}
      onValueChange={() => {}}
    />
  ),
})

export const SizeExtraSmall: Story = sizeStory("xs")

export const SizeDefault: Story = sizeStory("default")

export const SizeLarge: Story = sizeStory("lg")

// The same value, set here and inherited: only the number is muted.
export const Inherited: Story = {
  render: () => (
    <div className="flex gap-4">
      {[false, true].map((inherited) => (
        <Controlled
          key={String(inherited)}
          aria-label={inherited ? "Inherited width" : "Width"}
          label="W"
          unit="px"
          inherited={inherited}
          value={120}
          onValueChange={() => {}}
        />
      ))}
    </div>
  ),
}

// A reset button shows on hover and keyboard focus, before the unit, in room that is
// always kept. A long number is cut before it.
function WithReset(props: Partial<React.ComponentProps<typeof NumberField>>) {
  const [value, setValue] = useState<number | null>(props.value ?? 123456789.25)
  return (
    <NumberField
      aria-label="Width"
      label="W"
      unit="px"
      {...props}
      value={value}
      onValueChange={setValue}
      hoverAction={
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Reset"
          onClick={() => setValue(120)}
        >
          <RotateCcwIcon />
        </Button>
      }
    />
  )
}

export const HoverAction: Story = {
  render: () => (
    <div className="flex w-32 flex-col gap-2">
      <WithReset size="xs" />
      <WithReset size="default" />
      <WithReset size="lg" />
      <WithReset unit={undefined} aria-label="Width without a unit" />
      <WithReset disabled aria-label="Disabled width" />
    </div>
  ),
}
