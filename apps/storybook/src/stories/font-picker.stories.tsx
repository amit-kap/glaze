import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"

import { Button } from "@amit-kap/glaze/components/button"
import {
  FontFamilyPicker,
  FontWeightPicker,
} from "@amit-kap/glaze/components/font-picker"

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

// The same values, set here and inherited.
export const Inherited: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-2">
      {[false, true].map((inherited) => (
        <div key={String(inherited)} className="flex gap-1">
          <FontFamilyPicker
            families={FAMILIES}
            value="Georgia"
            inherited={inherited}
            onValueChange={() => {}}
          />
          <FontWeightPicker
            value={500}
            inherited={inherited}
            onValueChange={() => {}}
            className="w-28"
          />
        </div>
      ))}
    </div>
  ),
}
