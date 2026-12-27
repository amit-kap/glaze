import type { Meta, StoryObj } from "@storybook/react-vite"
import { useRef, useState } from "react"
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  HandIcon,
  ImageIcon,
  LayersIcon,
  MessageSquareIcon,
  MoonIcon,
  MousePointer2Icon,
  PaletteIcon,
  SquareIcon,
  SunIcon,
  TypeIcon,
  Undo2Icon,
} from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { DirectionProvider } from "@amit-kap/glaze/components/direction"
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
          'One choice from a short, always-visible set. A radio group drawn as a muted track with a pill that slides to the checked option; arrow keys move and select (an option with `activation: "manual"` is only focused by them). `variant="ghost"` draws no track and no pill, for a toolbar that is already a box. Use it for view state (mode, density, viewport); use ToggleGroup when several can be on at once, and Select when the list is too long to show at once. Give it a `label` — it names the choice for assistive tech and is not drawn.',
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

// --- Without a track -------------------------------------------------------

const tools = [
  { value: "select", label: "Select", icon: <MousePointer2Icon /> },
  { value: "hand", label: "Hand", icon: <HandIcon /> },
  { value: "frame", label: "Frame", icon: <SquareIcon /> },
  { value: "text", label: "Text", icon: <TypeIcon /> },
]

// `ghost` draws no track and no pill, so a floating toolbar is not a box inside
// a box, and each option lines up with a ghost icon Button.
export const GhostToolbar: Story = {
  args: {
    variant: "ghost",
    label: "Tool",
    value: "select",
    iconOnly: true,
    options: tools,
    onValueChange: () => {},
  },
  render: (args) => {
    const [value, setValue] = useState(args.value)
    return (
      <div className="flex w-fit items-center gap-1 rounded-container bg-popover p-1 shadow-floating ring-1 ring-border">
        <SegmentedControl {...args} value={value} onValueChange={setValue} />
        <Button variant="ghost" size="icon" aria-label="Undo">
          <Undo2Icon />
        </Button>
      </div>
    )
  },
}

// Icon-only options are exactly as big as a ghost icon Button at each size.
export const GhostSizes: Story = {
  args: GhostToolbar.args,
  render: (args) => {
    const [value, setValue] = useState(args.value)
    return (
      <div className="flex flex-col gap-2">
        {(
          [
            ["xs", "icon-xs"],
            ["default", "icon"],
            ["lg", "icon-lg"],
          ] as const
        ).map(([size, buttonSize]) => (
          <div key={size} data-size-row={size} className="flex gap-1">
            <SegmentedControl
              {...args}
              size={size}
              value={value}
              onValueChange={setValue}
            />
            <Button variant="ghost" size={buttonSize} aria-label="Undo">
              <Undo2Icon />
            </Button>
          </div>
        ))}
      </div>
    )
  },
}

export const GhostLabels: Story = {
  args: { ...Default.args, variant: "ghost" },
  render: Default.render,
}

// Under right-to-left the options and the arrow keys are mirrored.
export const GhostRightToLeft: Story = {
  args: GhostToolbar.args,
  render: (args) => {
    const [value, setValue] = useState(args.value)
    return (
      <DirectionProvider direction="rtl">
        <div dir="rtl">
          <SegmentedControl {...args} value={value} onValueChange={setValue} />
        </div>
      </DirectionProvider>
    )
  },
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

// --- Manual activation -----------------------------------------------------

// Arrow keys only move the focus onto Image, so passing it opens nothing.
// Space, Enter or a click opens the file dialog, and Image is chosen once a
// picture is picked. `data-reported` lists what the control reported.
export const ManualActivation: Story = {
  args: {
    label: "Fill type",
    value: "solid",
    options: [
      { value: "solid", label: "Solid" },
      { value: "gradient", label: "Gradient" },
      { value: "image", label: "Image", activation: "manual" },
    ],
    onValueChange: () => {},
  },
  render: (args) => {
    const [value, setValue] = useState(args.value)
    const [reported, setReported] = useState<string[]>([])
    const file = useRef<HTMLInputElement>(null)
    return (
      <div data-reported={reported.join(" ")}>
        <SegmentedControl
          {...args}
          value={value}
          onValueChange={(next) => {
            setReported((all) => [...all, next])
            if (next === "image") file.current?.click()
            else setValue(next)
          }}
        />
        <input
          ref={file}
          type="file"
          accept="image/*"
          hidden
          onChange={() => setValue("image")}
        />
      </div>
    )
  },
}

// The same in a ghost icon column, right to left: a tooltip trigger on the
// manual option and a disabled neighbour. `data-handled` lists what reached the
// option's own handlers.
export const ManualActivationRail: Story = {
  args: {
    variant: "ghost",
    label: "Insert",
    value: "select",
    iconOnly: true,
    orientation: "vertical",
    options: [
      { value: "select", label: "Select", icon: <MousePointer2Icon /> },
      { value: "text", label: "Text", icon: <TypeIcon />, disabled: true },
      {
        value: "image",
        label: "Image",
        icon: <ImageIcon />,
        activation: "manual",
      },
    ],
    onValueChange: () => {},
  },
  render: (args) => {
    const [value, setValue] = useState(args.value)
    const [reported, setReported] = useState<string[]>([])
    const [handled, setHandled] = useState<string[]>([])
    const handle = (name: string) => setHandled((all) => [...all, name])
    const options: typeof args.options = args.options.map((option) =>
      option.value === "image"
        ? {
            ...option,
            attrs: {
              onKeyDown: () => handle("keydown"),
              onFocus: () => handle("focus"),
              onClick: () => handle("click"),
              render: (props) => (
                <Tooltip>
                  <TooltipTrigger {...props} render={<span />} />
                  <TooltipContent side="right">Image</TooltipContent>
                </Tooltip>
              ),
            },
          }
        : option
    )
    return (
      <DirectionProvider direction="rtl">
        <div
          dir="rtl"
          data-reported={reported.join(" ")}
          data-handled={handled.join(" ")}
        >
          <SegmentedControl
            {...args}
            options={options}
            value={value}
            onValueChange={(next) => {
              setReported((all) => [...all, next])
              setValue(next)
            }}
          />
        </div>
      </DirectionProvider>
    )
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
