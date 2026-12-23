import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  LayersIcon,
  MessageSquareIcon,
  MoonIcon,
  PaletteIcon,
  SunIcon,
} from "lucide-react"

import { SegmentedControl } from "@amit-kap/glaze/components/segmented-control"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@amit-kap/glaze/components/tooltip"

const viewports = [
  { value: "fit", label: "Fit" },
  { value: "768", label: "768" },
  { value: "390", label: "390" },
]

const meta = {
  title: "Custom/SegmentedControl",
  component: SegmentedControl,
  parameters: {
    docs: {
      description: {
        component:
          "One choice from a short, always-visible set. A radio group drawn as a muted track with a pill that slides to the checked option; arrow keys move and select. Use it for view state (mode, density, viewport); use ToggleGroup when several can be on at once, and Select when the list is too long to show at once. Give it a `label` — it names the choice for assistive tech and is not drawn.",
      },
    },
  },
} satisfies Meta<typeof SegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

// --- Basic ----------------------------------------------------------------

export const Default: Story = {
  args: {
    label: "Preview width",
    value: "fit",
    options: viewports,
    onValueChange: () => {},
  },
  render: (args) => {
    const [value, setValue] = useState(args.value)
    return <SegmentedControl {...args} value={value} onValueChange={setValue} />
  },
}

// --- Sizes -----------------------------------------------------------------

export const SizeExtraSmall: Story = {
  args: { ...Default.args, size: "xs" },
  render: Default.render,
}

export const SizeDefault: Story = {
  args: { ...Default.args, size: "default" },
  render: Default.render,
}

export const SizeLarge: Story = {
  args: { ...Default.args, size: "lg" },
  render: Default.render,
}

// --- Icons in the label ----------------------------------------------------

export const WithIcons: Story = {
  args: {
    label: "Mode",
    value: "light",
    options: [
      { value: "light", label: <SunIcon /> },
      { value: "dark", label: <MoonIcon /> },
    ],
    onValueChange: () => {},
  },
  render: (args) => {
    const [value, setValue] = useState(args.value)
    return <SegmentedControl {...args} value={value} onValueChange={setValue} />
  },
}

// `icon` draws before the label; `iconOnly` hides the labels but keeps them as
// the accessible names.
export const IconOnly: Story = {
  args: {
    label: "Alignment",
    value: "left",
    iconOnly: true,
    options: [
      { value: "left", label: "Left", icon: <AlignLeftIcon /> },
      { value: "center", label: "Center", icon: <AlignCenterIcon /> },
      { value: "right", label: "Right", icon: <AlignRightIcon /> },
    ],
    onValueChange: () => {},
  },
  render: (args) => {
    const [value, setValue] = useState(args.value)
    return <SegmentedControl {...args} value={value} onValueChange={setValue} />
  },
}

export const Vertical: Story = {
  args: { ...IconOnly.args, orientation: "vertical" },
  render: (args) => {
    const [value, setValue] = useState(args.value)
    return <SegmentedControl {...args} value={value} onValueChange={setValue} />
  },
}

// `fullWidth` fills the container, the options sharing the width equally.
export const FullWidth: Story = {
  args: { ...Default.args, fullWidth: true },
  render: (args) => {
    const [value, setValue] = useState(args.value)
    return (
      <div className="w-72">
        <SegmentedControl {...args} value={value} onValueChange={setValue} />
      </div>
    )
  },
}

// Icon-only options of a `fullWidth` control share the width too.
export const FullWidthIconOnly: Story = {
  args: { ...IconOnly.args, fullWidth: true },
  render: FullWidth.render,
}

// --- Attributes and an icon rail -------------------------------------------

const panels = [
  { value: "layers", label: "Layers", icon: <LayersIcon /> },
  { value: "theme", label: "Theme", icon: <PaletteIcon /> },
  { value: "comments", label: "Comments", icon: <MessageSquareIcon /> },
]

// `attrs` reaches an option's radio: an id, a test hook, a name, a title.
// `render` takes an element too.
export const OptionAttributes: Story = {
  args: {
    ...Default.args,
    options: [
      { value: "fit", label: "Fit", attrs: { id: "preview-fit" } },
      {
        value: "768",
        label: "768",
        attrs: { "data-testid": "preview-768", "aria-label": "Tablet" },
      },
      {
        value: "390",
        label: "390",
        attrs: { id: "preview-390", render: <span title="Phone" /> },
      },
    ],
  },
  render: Default.render,
}

// `render` can draw the radio through a tooltip trigger, and `itemClassName`
// sizes every option, here 32px in a 40px rail at either density.
export const IconRail: Story = {
  args: {
    label: "Panel",
    value: "layers",
    iconOnly: true,
    orientation: "vertical",
    itemClassName: "size-8",
    className: "gap-1 p-1",
    options: panels.map((panel) => ({
      ...panel,
      attrs: {
        id: `rail-${panel.value}`,
        "data-testid": `rail-${panel.value}`,
        "aria-label": `${panel.label} panel`,
        render: (props) => (
          <Tooltip>
            <TooltipTrigger {...props} render={<span />} />
            <TooltipContent side="right">{panel.label}</TooltipContent>
          </Tooltip>
        ),
      },
    })),
    onValueChange: () => {},
  },
  render: (args) => {
    const [value, setValue] = useState(args.value)
    return <SegmentedControl {...args} value={value} onValueChange={setValue} />
  },
}

// --- A disabled option -----------------------------------------------------

export const DisabledOption: Story = {
  args: {
    label: "Density",
    value: "comfortable",
    options: [
      { value: "comfortable", label: "Comfortable" },
      { value: "compact", label: "Compact" },
      { value: "tight", label: "Tight", disabled: true },
    ],
    onValueChange: () => {},
  },
  render: (args) => {
    const [value, setValue] = useState(args.value)
    return <SegmentedControl {...args} value={value} onValueChange={setValue} />
  },
}
