import type { Meta, StoryObj } from "@storybook/react-vite"
import { PlusIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { NumberField } from "@amit-kap/glaze/components/number-field"
import { PanelSection } from "@amit-kap/glaze/components/panel-section"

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
  <Button variant="ghost" size="icon-sm" aria-label="Add">
    <PlusIcon />
  </Button>
)

export const Panel: Story = {
  render: () => (
    <div className="w-64 rounded-container border bg-sidebar">
      <PanelSection title="Position" divided={false}>
        <div className="grid grid-cols-2 gap-1 px-2 pb-2">
          <NumberField
            aria-label="X position"
            label="X"
            value={120}
            onValueChange={() => {}}
          />
          <NumberField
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
