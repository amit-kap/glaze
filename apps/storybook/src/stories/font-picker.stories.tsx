import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"

import { Button } from "@amit-kap/glaze/components/button"
import {
  FontFamilyPicker,
  FontWeightPicker,
} from "@amit-kap/glaze/components/font-picker"
import { RotateCcwIcon } from "lucide-react"

const FAMILIES = [
  "Arial",
  "Courier New",
  "Georgia",
  "Helvetica",
  "Inter Variable",
  "system-ui",
  "Times New Roman",
  "Verdana",
]

const meta = {
  title: "Custom/FontPicker",
  component: FontFamilyPicker,
  parameters: {
    docs: {
      description: {
        component:
          "`FontFamilyPicker` is a searchable list that draws each family in its own typeface; `FontWeightPicker` lists weights by their usual names. Both show a placeholder for a null (mixed) value. Pass `groups` instead of `families` for titled groups. Only the rows in view are drawn, so a list of thousands opens at once. The caller supplies the families and owns the value.",
      },
    },
  },
  args: { families: FAMILIES, value: null, onValueChange: () => {} },
} satisfies Meta<typeof FontFamilyPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => {
    const [family, setFamily] = useState<string | null>("Inter Variable")
    const [weight, setWeight] = useState<number | null>(500)
    return (
      <div className="flex w-64 gap-1">
        <FontFamilyPicker
          families={FAMILIES}
          value={family}
          onValueChange={setFamily}
        />
        <FontWeightPicker
          value={weight}
          onValueChange={setWeight}
          className="w-28"
        />
      </div>
    )
  },
}

// The value also changes from outside the picker, as with undo.
export const ChangedOutside: Story = {
  render: () => {
    const [family, setFamily] = useState<string | null>("Arial")
    return (
      <div className="flex w-64 flex-col gap-2">
        <FontFamilyPicker
          families={FAMILIES}
          value={family}
          onValueChange={setFamily}
        />
        <Button variant="outline" onClick={() => setFamily("Verdana")}>
          Set Verdana
        </Button>
      </div>
    )
  },
}

export const Mixed: Story = {
  render: () => (
    <div className="flex w-64 gap-1">
      <FontFamilyPicker
        families={FAMILIES}
        value={null}
        onValueChange={() => {}}
      />
      <FontWeightPicker
        value={null}
        onValueChange={() => {}}
        className="w-28"
      />
    </div>
  ),
}

const GROUPS = [
  { label: "On this computer", families: FAMILIES },
  {
    label: "Catalogue",
    families: Array.from(
      { length: 2000 },
      (_, index) => `Family ${String(index + 1).padStart(4, "0")}`
    ),
  },
]

// Titled groups over about 2,000 families. The list opens on the current one.
export const Grouped: Story = {
  render: () => {
    const [family, setFamily] = useState<string | null>("Family 1000")
    return (
      <div className="w-64">
        <FontFamilyPicker
          groups={GROUPS}
          value={family}
          onValueChange={setFamily}
        />
      </div>
    )
  },
}

// The same values, set here and inherited. A description says to a screen reader where
// they come from.
export const Inherited: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-2">
      <span id="font-picker-inherited-source" hidden>
        From the text style
      </span>
      {[false, true].map((inherited) => (
        <div key={String(inherited)} className="flex gap-1">
          <FontFamilyPicker
            families={FAMILIES}
            value="Georgia"
            inherited={inherited}
            aria-describedby={
              inherited ? "font-picker-inherited-source" : undefined
            }
            onValueChange={() => {}}
          />
          <FontWeightPicker
            value={500}
            inherited={inherited}
            aria-describedby={
              inherited ? "font-picker-inherited-source" : undefined
            }
            onValueChange={() => {}}
            className="w-28"
          />
        </div>
      ))}
    </div>
  ),
}

// A reset button shows on hover and keyboard focus, before the chevron, without opening
// the list.
function ResetPickers({ disabled }: { disabled?: boolean }) {
  const long = "A Family With A Very Long Name Indeed"
  const [family, setFamily] = useState<string | null>(long)
  const [weight, setWeight] = useState<number | null>(800)
  const reset = (label: string, onClick: () => void) => (
    <Button variant="ghost" size="icon-xs" aria-label={label} onClick={onClick}>
      <RotateCcwIcon />
    </Button>
  )
  const source = disabled ? undefined : "font-picker-action-source"
  return (
    <div className="flex gap-1">
      <FontFamilyPicker
        aria-label={disabled ? "Disabled family" : "Font family"}
        aria-describedby={source}
        families={[long, ...FAMILIES]}
        value={family}
        onValueChange={setFamily}
        disabled={disabled}
        hoverAction={reset("Reset family", () => setFamily("Arial"))}
      />
      <FontWeightPicker
        aria-label={disabled ? "Disabled weight" : "Font weight"}
        aria-describedby={source}
        value={weight}
        onValueChange={setWeight}
        disabled={disabled}
        className="w-28 shrink-0"
        hoverAction={reset("Reset weight", () => setWeight(400))}
      />
    </div>
  )
}

export const HoverAction: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-2">
      <span id="font-picker-action-source" hidden>
        From the text style
      </span>
      <ResetPickers />
      <ResetPickers disabled />
    </div>
  ),
}
