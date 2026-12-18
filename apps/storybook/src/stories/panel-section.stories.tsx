import type { Meta, StoryObj } from "@storybook/react-vite"
import { PlusIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { ColorField } from "@amit-kap/glaze/components/color-field"
import { NumberField } from "@amit-kap/glaze/components/number-field"
import { PanelSection } from "@amit-kap/glaze/components/panel-section"
import { PropertyRow } from "@amit-kap/glaze/components/property-row"

const meta = {
  title: "Custom/PanelSection",
  component: PanelSection,
  parameters: {
    docs: {
      description: {
        component:
          "A titled block of a side panel that folds away. The title is the trigger; controls in `actions` sit at the end of the header and stay usable while the section is closed. Stack sections to build a panel; turn `divided` off for the first one.",
      },
    },
  },
  args: { title: "Layout" },
} satisfies Meta<typeof PanelSection>

export default meta
type Story = StoryObj<typeof meta>

const add = (
  <Button variant="ghost" size="icon-xs" aria-label="Add">
    <PlusIcon />
  </Button>
)

export const Panel: Story = {
  render: () => (
    <div className="w-64 rounded-container border bg-sidebar">
      <PanelSection title="Position" divided={false}>
        <div className="grid grid-cols-2 gap-1 px-2 pb-2">
          <NumberField
            size="xs"
            aria-label="X position"
            label="X"
            value={120}
            onValueChange={() => {}}
          />
          <NumberField
            size="xs"
            aria-label="Y position"
            label="Y"
            value={64}
            onValueChange={() => {}}
          />
        </div>
      </PanelSection>
      <PanelSection title="Fill" actions={add}>
        <p className="px-3 pb-3 text-caption text-muted-foreground">
          One fill.
        </p>
      </PanelSection>
      <PanelSection title="Shadow" actions={add} defaultOpen={false}>
        <p className="px-3 pb-3 text-caption text-muted-foreground">
          No shadows.
        </p>
      </PanelSection>
    </div>
  ),
}

/** The default panel, or one that sets a larger size and wider padding for
 * everything inside it. */
function Sizes({ larger }: { larger?: boolean }) {
  return (
    <div
      data-control-size={larger ? "md" : undefined}
      className={
        larger
          ? "w-72 rounded-container border bg-sidebar [--panel-padding:--spacing(3)] [--property-row-gap:--spacing(2)]"
          : "w-64 rounded-container border bg-sidebar"
      }
    >
      <PanelSection title="Position" divided={false} actions={add}>
        <div className="grid grid-cols-2 gap-(--property-row-gap) px-(--panel-padding) pb-(--panel-padding)">
          <NumberField
            size="xs"
            aria-label="X position"
            label="X"
            value={120}
            onValueChange={() => {}}
          />
          <NumberField
            size="xs"
            aria-label="Y position"
            label="Y"
            value={64}
            onValueChange={() => {}}
          />
        </div>
      </PanelSection>
      <PanelSection title="Shadow" actions={add}>
        <div className="px-(--panel-padding) pb-(--panel-padding)">
          <PropertyRow
            name="shadow"
            onHiddenChange={() => {}}
            onRemove={() => {}}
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
              aria-label="Shadow Y"
              label="Y"
              value={4}
              onValueChange={() => {}}
            />
            <NumberField
              size="xs"
              aria-label="Shadow blur"
              label="B"
              value={12}
              onValueChange={() => {}}
            />
          </PropertyRow>
        </div>
      </PanelSection>
    </div>
  )
}

export const ControlSizeDefault: Story = { render: () => <Sizes /> }

// `data-control-size="md"` makes every `xs` control inside the panel as tall as
// a default one; `"lg"` makes it large. `--panel-padding` and
// `--property-row-gap` set the padding and the gaps.
export const ControlSizeMedium: Story = { render: () => <Sizes larger /> }
