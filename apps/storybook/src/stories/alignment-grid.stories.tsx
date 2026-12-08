import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"

import {
  AlignmentGrid,
  type AlignmentGridValue,
} from "@amit-kap/glaze/components/alignment-grid"

const meta = {
  title: "Custom/AlignmentGrid",
  component: AlignmentGrid,
  parameters: {
    docs: {
      description: {
        component:
          "A 3 × 3 pad that picks horizontal and vertical alignment together: one radio group, one tab stop, arrow keys move the choice. The chosen cell draws three bars for the direction content flows. A null value (mixed, or space-between) chooses no cell. `fill` fills the container's width.",
      },
    },
  },
  args: { value: null, onValueChange: () => {}, "aria-label": "Alignment" },
} satisfies Meta<typeof AlignmentGrid>

export default meta
type Story = StoryObj<typeof meta>

function Controlled({
  direction,
  fill,
}: {
  direction: "row" | "column"
  fill?: boolean
}) {
  const [value, setValue] = useState<AlignmentGridValue | null>({
    x: "center",
    y: "center",
  })
  return (
    <AlignmentGrid
      aria-label="Alignment"
      direction={direction}
      fill={fill}
      value={value}
      onValueChange={setValue}
    />
  )
}

export const Row: Story = { render: () => <Controlled direction="row" /> }

export const Column: Story = { render: () => <Controlled direction="column" /> }

// `fill` makes the grid fill its container, the cells sharing the width.
export const Fill: Story = {
  render: () => (
    <div className="w-48">
      <Controlled direction="row" fill />
    </div>
  ),
}

export const States: Story = {
  render: () => (
    <div className="flex gap-4">
      <AlignmentGrid
        aria-label="Mixed alignment"
        value={null}
        onValueChange={() => {}}
      />
      <AlignmentGrid
        aria-label="Disabled alignment"
        value={{ x: "start", y: "start" }}
        disabled
        onValueChange={() => {}}
      />
    </div>
  ),
}
