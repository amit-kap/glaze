import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"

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
          "`FontFamilyPicker` is a searchable list that draws each family in its own typeface; `FontWeightPicker` lists weights by their usual names. Both show a placeholder for a null (mixed) value. The caller supplies the families and owns the value.",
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
