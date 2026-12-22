import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"

import {
  AlignmentGrid,
  type AlignmentGridShownValue,
  type AlignmentGridValue,
} from "@amit-kap/glaze/components/alignment-grid"

const meta = {
  title: "Custom/AlignmentGrid",
  component: AlignmentGrid,
  parameters: {
    docs: {
      description: {
        component:
          "A 3 × 3 pad that picks horizontal and vertical alignment together: one radio group, one tab stop, arrow keys move the choice. The chosen cell draws three bars for the direction content flows. A null value (mixed) chooses no cell. The value can also be `between`, `around` or `evenly` along the direction and `stretch` or `baseline` across it: those are drawn across the cells, and a click picks a point again. `fill` fills the container's width.",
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

export const Mixed: Story = {
  render: () => (
    <AlignmentGrid
      aria-label="Mixed alignment"
      value={null}
      onValueChange={() => {}}
    />
  ),
}

function Shown({
  direction,
  initial,
  label,
}: {
  direction: "row" | "column"
  initial: AlignmentGridShownValue
  label: string
}) {
  const [value, setValue] = useState<AlignmentGridShownValue>(initial)
  return (
    <AlignmentGrid
      aria-label={label}
      direction={direction}
      value={value}
      onValueChange={setValue}
    />
  )
}

// Spread values along the direction, stretch and baseline across it.
export const BeyondPoints: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {(["row", "column"] as const).map((direction) => (
        <div key={direction} className="flex flex-wrap gap-4">
          {(
            [
              ["between", "center"],
              ["around", "center"],
              ["evenly", "center"],
              ["center", "stretch"],
              ["center", "baseline"],
              ["between", "stretch"],
              ["between", "baseline"],
            ] as const
          ).map(([main, cross]) => (
            <Shown
              key={`${main}-${cross}`}
              label={`${direction} ${main} ${cross}`}
              direction={direction}
              initial={
                direction === "row"
                  ? { x: main, y: cross }
                  : { x: cross, y: main }
              }
            />
          ))}
        </div>
      ))}
    </div>
  ),
}

export const Disabled: Story = {
  render: () => (
    <AlignmentGrid
      aria-label="Disabled alignment"
      value={{ x: "start", y: "start" }}
      disabled
      onValueChange={() => {}}
    />
  ),
}
