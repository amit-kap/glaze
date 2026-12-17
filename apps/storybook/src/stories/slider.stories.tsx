import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Label } from "@amit-kap/glaze/components/label"
import { Slider, type SliderProps } from "@amit-kap/glaze/components/slider"

// Args describe the default variant; the inset stories render their own.
type DefaultSliderArgs = Extract<SliderProps, { variant?: "default" }>

// Stories follow the upstream shadcn/ui (base-nova) Slider examples:
// https://ui.shadcn.com/docs/components/base/slider
const meta = {
  title: "Components/Slider",
  component: Slider as React.ComponentType<DefaultSliderArgs>,
  parameters: {
    docs: {
      description: {
        component:
          'An input where the user selects a value from within a given range. Pass an array to `defaultValue` or `value`; one entry per thumb. `variant="inset"` wraps the thumb in a capsule track: it takes `size`, `ticks` (a dot at every step the fill has not reached; keep it to about 20 stops) and `showMinMax`, and is horizontal only.',
      },
    },
  },
  args: { defaultValue: [75], max: 100, step: 1, "aria-label": "Volume" },
  argTypes: {
    variant: { control: "inline-radio", options: ["default", "inset"] },
    orientation: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
    },
    disabled: { control: "boolean" },
  },
  decorators: [
    (Story) => (
      <div className="w-xs">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<DefaultSliderArgs>

export default meta
type Story = StoryObj<typeof meta>

// --- Basic ----------------------------------------------------------------

export const Default: Story = {}

// --- Variants -------------------------------------------------------------

export const Range: Story = {
  args: { defaultValue: [25, 50], step: 5, "aria-label": "Range" },
}

export const MultipleThumbs: Story = {
  args: { defaultValue: [10, 20, 70], step: 10, "aria-label": "Stops" },
}

export const Vertical: Story = {
  render: () => (
    <div className="flex items-center justify-center gap-6">
      <Slider
        defaultValue={[50]}
        max={100}
        step={1}
        orientation="vertical"
        className="h-40"
        aria-label="Bass"
      />
      <Slider
        defaultValue={[25]}
        max={100}
        step={1}
        orientation="vertical"
        className="h-40"
        aria-label="Treble"
      />
    </div>
  ),
}

// --- States ---------------------------------------------------------------

export const Disabled: Story = {
  args: { defaultValue: [50], disabled: true },
}

// --- Compositions ---------------------------------------------------------

export const Controlled: Story = {
  render: function Render() {
    const [value, setValue] = React.useState([0.3, 0.7])

    return (
      <div className="grid gap-3">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="slider-demo-temperature">Temperature</Label>
          <span className="text-body text-muted-foreground">
            {value.join(", ")}
          </span>
        </div>
        <Slider
          id="slider-demo-temperature"
          value={value}
          onValueChange={(value) => setValue(value as number[])}
          min={0}
          max={1}
          step={0.1}
        />
      </div>
    )
  },
}

// --- Inset ----------------------------------------------------------------

export const Inset: Story = {
  render: () => (
    <div className="grid gap-6">
      <Slider variant="inset" defaultValue={[40]} aria-label="Volume" />
      <Slider
        variant="inset"
        defaultValue={[40]}
        step={10}
        ticks
        aria-label="Volume with ticks"
      />
    </div>
  ),
}

export const InsetSizes: Story = {
  render: () => (
    <div className="grid gap-4">
      <Slider
        variant="inset"
        size="sm"
        defaultValue={[50]}
        aria-label="Small"
      />
      <Slider variant="inset" defaultValue={[50]} aria-label="Default" />
      <Slider
        variant="inset"
        size="lg"
        defaultValue={[50]}
        aria-label="Large"
      />
    </div>
  ),
}

export const InsetRange: Story = {
  render: () => (
    <Slider variant="inset" defaultValue={[25, 70]} aria-label="Price range" />
  ),
}

export const InsetTicks: Story = {
  render: () => (
    <Slider
      variant="inset"
      defaultValue={[40]}
      step={10}
      ticks
      aria-label="Opacity"
    />
  ),
}

export const InsetMinMax: Story = {
  render: () => (
    <Slider
      variant="inset"
      defaultValue={[40]}
      showMinMax
      aria-label="Volume"
    />
  ),
}

export const InsetTicksAndMinMax: Story = {
  render: () => (
    <Slider
      variant="inset"
      defaultValue={[40]}
      step={10}
      ticks
      showMinMax
      aria-label="Opacity"
    />
  ),
}

export const InsetDisabled: Story = {
  render: () => (
    <Slider variant="inset" defaultValue={[50]} disabled aria-label="Volume" />
  ),
}

export const InsetControlled: Story = {
  render: function Render() {
    const [value, setValue] = React.useState([30, 80])

    return (
      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="inset-slider-demo-price">Price range</Label>
          <span className="text-body text-muted-foreground">
            €{value[0]} – €{value[1]}
          </span>
        </div>
        <Slider
          variant="inset"
          id="inset-slider-demo-price"
          value={value}
          onValueChange={(v) => setValue(v as number[])}
          step={5}
        />
      </div>
    )
  },
}
