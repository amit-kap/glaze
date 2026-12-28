import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ColorPicker } from "@amit-kap/glaze/components/color-picker"
import { DirectionProvider } from "@amit-kap/glaze/components/direction"

// Glaze's own component; the format switcher and eyedropper follow the colour
// picker at https://www.fluidfunctionalism.com/docs/color-picker.
const meta = {
  title: "Custom/Color Picker",
  component: ColorPicker,
  parameters: {
    docs: {
      description: {
        component:
          "Pick a colour from a saturation and brightness area, a hue slider and an opacity slider, or type it in HEX, RGB, HSL or OKLCH. `value` and `defaultValue` take any of those CSS colour strings; `onValueChange` returns the colour written in the current format, with its sRGB channels.",
      },
    },
  },
  args: { defaultValue: "#6B97FF", defaultFormat: "hex" },
  argTypes: {
    defaultFormat: {
      control: "inline-radio",
      options: ["hex", "rgb", "hsl", "oklch"],
    },
    hideEyedropper: { control: "boolean" },
    hideOpacity: { control: "boolean" },
    hidePreview: { control: "boolean" },
  },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ColorPicker>

export default meta
type Story = StoryObj<typeof meta>

// --- Basic ----------------------------------------------------------------

export const Default: Story = {}

// --- Variants -------------------------------------------------------------

export const Rgb: Story = {
  args: { defaultValue: "rgb(107 151 255)", defaultFormat: "rgb" },
}

export const Hsl: Story = {
  args: { defaultValue: "hsl(222 100% 71%)", defaultFormat: "hsl" },
}

export const Oklch: Story = {
  args: { defaultValue: "oklch(69.3% 0.161 265.2)", defaultFormat: "oklch" },
}

export const WithOpacity: Story = {
  args: { defaultValue: "#6B97FF80" },
}

export const Swatches: Story = {
  args: {
    swatches: [
      "#171717",
      "#E7000B",
      "#A65F00",
      "#008236",
      "#155DFC",
      "#6B97FF",
    ],
  },
}

// For a colour that cannot be translucent, such as a page's background.
// The stored value may still carry an alpha: it is shown opaque, and written
// opaque once something is changed.
export const HideOpacity: Story = {
  render: () => {
    const [value, setValue] = React.useState("#6B97FF80")
    const [alpha, setAlpha] = React.useState<number>()
    return (
      <div className="flex flex-col gap-4">
        <ColorPicker
          hideOpacity
          value={value}
          onValueChange={(next, color) => {
            setValue(next)
            setAlpha(color.a)
          }}
          swatches={["#171717", "#E7000B80", "#6B97FF"]}
        />
        <p className="text-body text-muted-foreground">
          Value:{" "}
          <code className="font-mono text-caption" data-alpha={alpha}>
            {value}
          </code>
        </p>
      </div>
    )
  },
}

// For a caller that already shows the colour beside the picker.
export const WithoutPreview: Story = {
  args: { defaultValue: "oklch(55% 0.2 260)", hidePreview: true },
}

// The area, the tracks and the channel fields still read left to right.
export const RightToLeft: Story = {
  args: { defaultValue: "rgb(107 151 255 / 0.5)", defaultFormat: "rgb" },
  render: (args) => (
    <DirectionProvider direction="rtl">
      <div dir="rtl">
        <ColorPicker {...args} />
      </div>
    </DirectionProvider>
  ),
}

// --- Controlled -----------------------------------------------------------

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = React.useState("#171717")
    return (
      <div className="flex flex-col gap-4">
        <ColorPicker value={value} onValueChange={setValue} />
        <p className="text-body text-muted-foreground">
          Value: <code className="font-mono text-caption">{value}</code>
        </p>
      </div>
    )
  },
}
