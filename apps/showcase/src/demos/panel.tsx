import * as React from "react"
import { PlusIcon } from "lucide-react"

import {
  AlignmentGrid,
  type AlignmentGridValue,
} from "@amit-kap/glaze/components/alignment-grid"
import { Button } from "@amit-kap/glaze/components/button"
import { ColorField } from "@amit-kap/glaze/components/color-field"
import {
  FontFamilyPicker,
  FontWeightPicker,
} from "@amit-kap/glaze/components/font-picker"
import { NumberField } from "@amit-kap/glaze/components/number-field"
import { PanelSection } from "@amit-kap/glaze/components/panel-section"
import { PropertyRow } from "@amit-kap/glaze/components/property-row"

const FAMILIES = ["Arial", "Georgia", "Helvetica", "Inter Variable", "Verdana"]

// Stories: Panel Section, Number Field, Alignment Grid, Color Field,
// Property Row, Font Picker — the property-panel controls from Duet, together.
export function PropertiesPanelDemo() {
  const [x, setX] = React.useState(120)
  const [y, setY] = React.useState(64)
  const [align, setAlign] = React.useState<AlignmentGridValue | null>({
    x: "center",
    y: "center",
  })
  const [gap, setGap] = React.useState(12)
  const [fill, setFill] = React.useState("#0C8CE9")
  const [shadowHidden, setShadowHidden] = React.useState(false)
  const [family, setFamily] = React.useState<string | null>("Inter Variable")
  const [weight, setWeight] = React.useState<number | null>(500)

  return (
    <div className="w-64 overflow-hidden rounded-container border bg-sidebar">
      <PanelSection title="Position" divided={false}>
        <div className="grid grid-cols-2 gap-1 px-2 pb-2">
          <NumberField
            size="xs"
            aria-label="X position"
            label="X"
            value={x}
            onValueChange={setX}
          />
          <NumberField
            size="xs"
            aria-label="Y position"
            label="Y"
            value={y}
            onValueChange={setY}
          />
        </div>
      </PanelSection>
      <PanelSection title="Flex">
        <div className="flex items-center gap-2 px-2 pb-2">
          <AlignmentGrid
            aria-label="Alignment"
            value={align}
            onValueChange={setAlign}
          />
          <NumberField
            size="xs"
            aria-label="Gap"
            label="Gap"
            min={0}
            value={gap}
            onValueChange={setGap}
          />
        </div>
      </PanelSection>
      <PanelSection title="Fill">
        <div className="px-2 pb-2">
          <ColorField
            aria-label="Fill colour"
            value={fill}
            onValueChange={setFill}
          />
        </div>
      </PanelSection>
      <PanelSection
        title="Shadow"
        actions={
          <Button variant="ghost" size="icon-xs" aria-label="Add shadow">
            <PlusIcon />
          </Button>
        }
      >
        <div className="px-2 pb-2">
          <PropertyRow
            name="shadow"
            hidden={shadowHidden}
            onHiddenChange={setShadowHidden}
            onRemove={() => {}}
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
      <PanelSection title="Text">
        <div className="flex gap-1 px-2 pb-2">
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
      </PanelSection>
    </div>
  )
}
