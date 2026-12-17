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

/** Both panels side by side: the default, and one that sets a larger size
 * and wider padding for everything inside it. */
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

export const ControlSize: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Set `data-control-size="md"` on a panel to make every `xs` control inside it (fields, colour and font pickers, the gradient editor, icon buttons) as tall as a default one, or `"lg"` for a large one. `--panel-padding` sets the header\'s inline padding, and content lines up with it through `px-(--panel-padding)`; `--property-row-gap` sets the gaps of property rows and the gradient editor. Left: defaults. Right: `md` (32px) controls, 12px padding, 8px gaps.',
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap items-start gap-4">
      <Sizes />
      <Sizes larger />
    </div>
  ),
}
