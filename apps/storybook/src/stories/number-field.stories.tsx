import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { MoveHorizontalIcon } from "lucide-react"

import { NumberField } from "@amit-kap/glaze/components/number-field"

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

export const UnitAndIcon: Story = {
  render: () => (
    <div className="flex w-72 gap-2">
      <Controlled
        aria-label="Opacity"
        unit="%"
        min={0}
        max={100}
        value={80}
        onValueChange={() => {}}
      />
      <Controlled
        aria-label="Gap"
        label={<MoveHorizontalIcon />}
        min={0}
        value={12}
        onValueChange={() => {}}
      />
      <Controlled
        aria-label="Rotation"
        unit="°"
        value={45}
        onValueChange={() => {}}
      />
    </div>
  ),
}

export const States: Story = {
  render: () => (
    <div className="flex w-40 flex-col gap-2">
      <NumberField
        aria-label="Width"
        label="W"
        value={null}
        placeholder="Mixed"
        onValueChange={() => {}}
      />
      <NumberField
        aria-label="Y position"
        label="Y"
        value={64}
        disabled
        onValueChange={() => {}}
      />
      <NumberField
        aria-label="Height"
        label="H"
        value={900}
        onValueChange={() => {}}
      />
    </div>
  ),
}

// The same three heights as Button, Input and Select; `xs` is for side panels.
export const Sizes: Story = {
  render: () => (
    <div className="flex w-40 flex-col gap-2">
      {(["xs", "default", "lg"] as const).map((size) => (
        <NumberField
          key={size}
          aria-label={`Width, ${size}`}
          label="W"
          size={size}
          value={120}
          onValueChange={() => {}}
        />
      ))}
    </div>
  ),
}
