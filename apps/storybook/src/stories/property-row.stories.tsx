import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"

import { ColorField } from "@amit-kap/glaze/components/color-field"
import { NumberField } from "@amit-kap/glaze/components/number-field"
import { PropertyRow } from "@amit-kap/glaze/components/property-row"

const meta = {
  title: "Custom/PropertyRow",
  component: PropertyRow,
  parameters: {
    docs: {
      description: {
        component:
          'One entry of a stacked property (one shadow, one border): a line of fields, an optional second line, and the show / hide and remove controls every entry shares. Each control appears when its handler is given; a hidden entry is drawn faded. `name` names the controls: "shadow" gives "Hide shadow" and "Remove shadow".',
      },
    },
  },
  args: { name: "shadow", children: null },
} satisfies Meta<typeof PropertyRow>

export default meta
type Story = StoryObj<typeof meta>

export const Shadows: Story = {
  render: () => {
    const [rows, setRows] = useState([
      { id: 1, x: 0, y: 4, blur: 12, hidden: false },
      { id: 2, x: 0, y: 1, blur: 2, hidden: true },
    ])
    return (
      <div className="flex w-64 flex-col gap-3">
        {rows.map((row) => (
          <PropertyRow
            key={row.id}
            name="shadow"
            hidden={row.hidden}
            onHiddenChange={(hidden) =>
              setRows((all) =>
                all.map((r) => (r.id === row.id ? { ...r, hidden } : r))
              )
            }
            onRemove={() =>
              setRows((all) => all.filter((r) => r.id !== row.id))
            }
            secondary={
              <ColorField
                aria-label="Shadow colour"
                value="rgba(0, 0, 0, 0.2)"
                onValueChange={() => {}}
              />
            }
          >
            <NumberField
              size="xs"
              aria-label="Shadow X"
              label="X"
              value={row.x}
              onValueChange={() => {}}
            />
            <NumberField
              size="xs"
              aria-label="Shadow Y"
              label="Y"
              value={row.y}
              onValueChange={() => {}}
            />
            <NumberField
              size="xs"
              aria-label="Shadow blur"
              label="B"
              value={row.blur}
              onValueChange={() => {}}
            />
          </PropertyRow>
        ))}
      </div>
    )
  },
}
