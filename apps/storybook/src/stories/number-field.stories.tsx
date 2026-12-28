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

// Empty, but drawn at a size: a step or scrub starts there, and the placeholder stays
// until then.
function Drawn({
  drawn,
  placeholder,
  ...props
}: Pick<
  React.ComponentProps<typeof NumberField>,
  "aria-label" | "label" | "placeholder" | "min"
> & {
  drawn: number
}) {
  const [value, setValue] = useState<number | null>(null)
  const [committed, setCommitted] = useState<number | null>(null)
  const [delta, setDelta] = useState<number>()
  return (
    <div
      className="w-40"
      data-committed={committed ?? undefined}
      data-delta={delta}
    >
      <NumberField
        {...props}
        value={value}
        stepFrom={drawn}
        placeholder={placeholder}
        onValueChange={(next, details) => {
          setValue(next)
          setDelta(details.delta)
        }}
        onValueCommitted={setCommitted}
      />
    </div>
  )
}

export const StepFrom: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Drawn
        aria-label="Drawn width"
        label="W"
        placeholder="Fill"
        drawn={320}
        min={1}
      />
      <Drawn
        aria-label="Drawn height"
        label="H"
        placeholder="Hug"
        drawn={1.5}
        min={1}
      />
    </div>
  ),
}

// One field for two widths that differ: it stays empty, and each moves by `delta`.
function Both() {
  const [widths, setWidths] = useState([320, 200])
  return (
    <div className="flex w-40 flex-col gap-2">
      <NumberField
        aria-label="Width of both"
        label="W"
        min={1}
        value={null}
        placeholder="Varies"
        onValueChange={(value, { delta }) =>
          setWidths((current) =>
            current.map((width) =>
              delta === undefined ? value : Math.max(1, width + delta)
            )
          )
        }
      />
      <output className="text-caption text-muted-foreground">
        {widths.join(", ")}
      </output>
    </div>
  )
}

export const Delta: Story = { render: () => <Both /> }

// Shows a number that is not set, such as the size a layer is drawn at, until one is
// entered. `data-calls` lists what the field reported, `data-focus` its focus and blur.
function Shown({
  shown,
  word,
  measured = true,
  ...props
}: Pick<
  React.ComponentProps<typeof NumberField>,
  "aria-label" | "label" | "min" | "max" | "measured"
> & {
  shown: number
  /** The end word while the number is only measured. */
  word: string
}) {
  const [set, setSet] = useState<number | null>(null)
  const [calls, setCalls] = useState<string[]>([])
  const log = (call: string) => setCalls((current) => [...current, call])
  const [focus, setFocus] = useState<string[]>([])
  const see = (event: string) => setFocus((current) => [...current, event])
  return (
    <div
      className="w-40"
      data-calls={calls.join(" ")}
      data-focus={focus.join(" ")}
    >
      <NumberField
        {...props}
        onFocus={() => see("focus")}
        onBlur={() => see("blur")}
        value={set ?? shown}
        measured={measured && set === null}
        unit={set === null ? word : undefined}
        onValueChange={(value, { reason }) => {
          setSet(value)
          log(`${reason}:${value}`)
        }}
        onValueCommitted={(value) => log(`commit:${value}`)}
      />
    </div>
  )
}

export const Measured: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Shown
        aria-label="Fill width"
        label="W"
        word="Fill"
        shown={320}
        min={1}
      />
      <Shown
        aria-label="Hug height"
        label="H"
        word="Hug"
        shown={120.456}
        min={1}
      />
      <Shown
        aria-label="Drawn opacity"
        label="O"
        word="Auto"
        shown={100}
        min={0}
        max={100}
      />
      <Shown
        aria-label="Width without measured"
        label="W"
        word="Fill"
        shown={320}
        measured={false}
      />
      <Shown
        aria-label="Height without measured"
        label="H"
        word="Hug"
        shown={120.456}
        measured={false}
      />
    </div>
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

// The same value, set here and inherited: only the number is muted. A description says
// to a screen reader where it comes from.
export const Inherited: Story = {
  render: () => (
    <div className="flex gap-4">
      <span id="number-field-inherited-source" hidden>
        From the frame
      </span>
      {[false, true].map((inherited) => (
        <Controlled
          key={String(inherited)}
          aria-label={inherited ? "Inherited width" : "Width"}
          label="W"
          unit="px"
          inherited={inherited}
          aria-describedby={
            inherited ? "number-field-inherited-source" : undefined
          }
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
      <span id="number-field-action-source" hidden>
        From the frame
      </span>
      <WithReset size="xs" aria-describedby="number-field-action-source" />
      <WithReset size="default" />
      <WithReset size="lg" />
      <WithReset unit={undefined} aria-label="Width without a unit" />
      <WithReset disabled aria-label="Disabled width" />
    </div>
  ),
}
