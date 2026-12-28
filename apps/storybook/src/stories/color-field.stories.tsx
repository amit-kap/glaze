import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"

import { ColorField } from "@amit-kap/glaze/components/color-field"
import { RotateCcwIcon } from "lucide-react"
import { Button } from "@amit-kap/glaze/components/button"

const meta = {
  title: "Custom/ColorField",
  component: ColorField,
  parameters: {
    docs: {
      description: {
        component:
          "One colour in a property row: a swatch that opens `ColorPicker` in a popover, the hex code as text, and the opacity as a percentage. A typed code counts on Enter or blur; a pick is live and ends when the popover closes. A value that is not a fixed colour (a variable, `currentColor`) is shown as text.",
      },
    },
  },
  args: {
    value: "#0C8CE9",
    onValueChange: () => {},
    "aria-label": "Fill colour",
  },
} satisfies Meta<typeof ColorField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState("#0C8CE9")
    return (
      <div className="w-56">
        <ColorField
          aria-label="Fill colour"
          value={value}
          onValueChange={setValue}
        />
      </div>
    )
  },
}

export const Translucent: Story = {
  render: () => (
    <div className="w-56">
      <ColorField
        aria-label="Shadow colour"
        value="rgba(0, 0, 0, 0.2)"
        onValueChange={() => {}}
      />
    </div>
  ),
}

export const HideOpacity: Story = {
  render: () => (
    <div className="w-56">
      <ColorField
        aria-label="Page background"
        value="#FFFFFF"
        hideOpacity
        onValueChange={() => {}}
      />
    </div>
  ),
}

export const Variable: Story = {
  render: () => (
    <div className="w-56">
      <ColorField
        aria-label="Text colour"
        value="var(--foreground)"
        onValueChange={() => {}}
      />
    </div>
  ),
}

export const Mixed: Story = {
  render: () => (
    <div className="w-56">
      <ColorField
        aria-label="Mixed colour"
        value={null}
        placeholder="Mixed"
        onValueChange={() => {}}
      />
    </div>
  ),
}

export const Disabled: Story = {
  render: () => (
    <div className="w-56">
      <ColorField
        aria-label="Disabled colour"
        value="#F472B6"
        disabled
        onValueChange={() => {}}
      />
    </div>
  ),
}

// A word after the value says where it comes from. A long value gives way to it.
export const EndAdornment: Story = {
  render: () => (
    <div className="flex w-56 flex-col gap-2">
      <span id="color-field-end-source" hidden>
        From the theme
      </span>
      <ColorField
        aria-label="Inherited colour"
        aria-describedby="color-field-end-source"
        value="#FFFFFF"
        endAdornment="Default"
        onValueChange={() => {}}
      />
      <ColorField
        aria-label="Inherited variable"
        value="var(--muted-foreground)"
        endAdornment="Default"
        onValueChange={() => {}}
      />
    </div>
  ),
}

// A colour written by name shows as its hex code and keeps its name until it is changed.
export const Named: Story = {
  render: () => {
    const [values, setValues] = useState([
      "red",
      "rebeccapurple",
      "transparent",
    ])
    return (
      <div className="flex w-56 flex-col gap-2">
        {values.map((value, index) => (
          <ColorField
            key={index}
            aria-label={`Named colour ${index + 1}`}
            value={value}
            onValueChange={(next) =>
              setValues(values.map((old, i) => (i === index ? next : old)))
            }
          />
        ))}
        <output className="font-mono text-caption text-muted-foreground">
          {values.join(", ")}
        </output>
      </div>
    )
  },
}

// The value written follows `format`; the text field still takes hex.
export const Format: Story = {
  render: () => {
    const [value, setValue] = useState("rgb(12 140 233)")
    return (
      <div className="flex w-56 flex-col gap-2">
        <ColorField
          aria-label="Shadow colour"
          format="rgb"
          value={value}
          onValueChange={setValue}
        />
        <p className="text-body text-muted-foreground">
          Value: <code className="font-mono text-caption">{value}</code>
        </p>
      </div>
    )
  },
}

// The same value, set here and inherited: the code and the opacity's number are muted.
// A description says to a screen reader where the colour comes from.
export const Inherited: Story = {
  render: () => (
    <div className="flex w-56 flex-col gap-2">
      <span id="color-field-inherited-source" hidden>
        From the frame
      </span>
      <ColorField
        aria-label="Fill colour"
        value="#0C8CE9CC"
        onValueChange={() => {}}
      />
      <ColorField
        aria-label="Inherited fill colour"
        value="#0C8CE9CC"
        inherited
        aria-describedby="color-field-inherited-source"
        onValueChange={() => {}}
      />
    </div>
  ),
}

// A reset button shows on hover and keyboard focus, before the end word, in room that
// is always kept. A long value is cut before it.
function WithReset({
  initial,
  ...props
}: Partial<React.ComponentProps<typeof ColorField>> & { initial: string }) {
  const [value, setValue] = useState(initial)
  return (
    <ColorField
      aria-label="Fill colour"
      {...props}
      value={value}
      onValueChange={setValue}
      hoverAction={
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Reset"
          onClick={() => setValue("#0C8CE9")}
        >
          <RotateCcwIcon />
        </Button>
      }
    />
  )
}

export const HoverAction: Story = {
  render: () => (
    <div className="flex w-56 flex-col gap-2">
      <span id="color-field-action-source" hidden>
        From the theme
      </span>
      <WithReset initial="#D92D20" />
      <WithReset
        aria-label="Variable colour"
        aria-describedby="color-field-action-source"
        initial="var(--muted-foreground)"
        endAdornment="Mixed"
      />
      <WithReset aria-label="Disabled colour" initial="#D92D20" disabled />
    </div>
  ),
}
