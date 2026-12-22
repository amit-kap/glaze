import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"

import {
  GradientEditor,
  type GradientEditorValue,
  gradientCss,
} from "@amit-kap/glaze/components/gradient-editor"

const BLUE_PINK: GradientEditorValue = {
  kind: "linear",
  angle: 90,
  stops: [
    { color: "#0C8CE9", position: 0 },
    { color: "#F472B6", position: 100 },
  ],
}

const meta = {
  title: "Custom/GradientEditor",
  component: GradientEditor,
  parameters: {
    docs: {
      description: {
        component:
          "Stops and angle of a gradient: a track painted with the stops, handles that are dragged, added by a click on the track and removed with Delete, a kind select (linear, radial, conic), the angle, and the selected stop's position and colour. `gradientCss(value)` writes the CSS.",
      },
    },
  },
  args: {
    value: BLUE_PINK,
    onValueChange: () => {},
    "aria-label": "Fill gradient",
  },
} satisfies Meta<typeof GradientEditor>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState(BLUE_PINK)
    return (
      <div className="flex w-60 flex-col gap-2">
        <GradientEditor
          aria-label="Fill gradient"
          value={value}
          onValueChange={setValue}
        />
        <div
          className="h-16 rounded-control border"
          style={{ backgroundImage: gradientCss(value) }}
        />
      </div>
    )
  },
}

/* A parent whose source of truth is serialised (CSS, a file, a URL): the stops are new
   objects on every render, and a drag still holds on to its stop. */
export const Serialised: Story = {
  render: () => {
    const [saved, setSaved] = useState(() =>
      JSON.stringify({
        ...BLUE_PINK,
        stops: [
          BLUE_PINK.stops[0],
          { color: "#8B5CF6", position: 50 },
          BLUE_PINK.stops[1],
        ],
      })
    )
    return (
      <div className="w-60">
        <GradientEditor
          aria-label="Saved gradient"
          value={JSON.parse(saved) as GradientEditorValue}
          onValueChange={(value) => setSaved(JSON.stringify(value))}
        />
      </div>
    )
  },
}

export const Disabled: Story = {
  render: () => (
    <div className="w-60">
      <GradientEditor
        aria-label="Fill gradient"
        value={BLUE_PINK}
        disabled
        onValueChange={() => {}}
      />
    </div>
  ),
}
