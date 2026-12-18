import * as React from "react"
import { PlusIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { NumberField } from "@amit-kap/glaze/components/number-field"
import { PanelSection } from "@amit-kap/glaze/components/panel-section"
import { PropertyRow } from "@amit-kap/glaze/components/property-row"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@amit-kap/glaze/components/resizable"
import { ScrollArea } from "@amit-kap/glaze/components/scroll-area"
import { Separator } from "@amit-kap/glaze/components/separator"

import type { Cell } from "./cell"

function PanelSectionCell() {
  const [opacity, setOpacity] = React.useState(100)
  const [blur, setBlur] = React.useState<number | null>(null)
  return (
    <PanelSection
      title="Appearance"
      divided={false}
      className="w-full"
      actions={
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Add blur"
          disabled={blur !== null}
          onClick={() => setBlur(4)}
        >
          <PlusIcon />
        </Button>
      }
    >
      <div className="flex flex-col gap-1 px-(--panel-padding) text-body">
        <PropertyRow name="opacity">
          <span className="flex-1 text-muted-foreground">Opacity</span>
          <NumberField
            size="xs"
            aria-label="Opacity"
            unit="%"
            min={0}
            max={100}
            value={opacity}
            onValueChange={setOpacity}
            className="w-16"
          />
        </PropertyRow>
        {blur !== null && (
          <PropertyRow name="blur" onRemove={() => setBlur(null)}>
            <span className="flex-1 text-muted-foreground">Blur</span>
            <NumberField
              size="xs"
              aria-label="Blur"
              unit="px"
              min={0}
              value={blur}
              onValueChange={setBlur}
              className="w-16"
            />
          </PropertyRow>
        )}
      </div>
    </PanelSection>
  )
}

function ResizableCell() {
  return (
    <div className="h-22 w-full rounded-control border text-body font-medium">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize="40%" minSize="20%">
          <div className="flex h-full items-center justify-center">One</div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize="60%" minSize="20%">
          <div className="flex h-full items-center justify-center">Two</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}

const versions = ["0.7.0", "0.6.0", "0.5.0", "0.4.0", "0.3.0", "0.2.0"]

function ScrollAreaCell() {
  return (
    <ScrollArea className="h-24 w-full max-w-50 rounded-control border">
      <ul className="flex flex-col gap-2 px-3 py-2 text-body">
        {versions.map((version) => (
          <li key={version}>v{version}</li>
        ))}
      </ul>
    </ScrollArea>
  )
}

function SeparatorCell() {
  return (
    <div className="flex h-5 items-center gap-4 text-body">
      <span>Blog</span>
      <Separator orientation="vertical" />
      <span>Docs</span>
      <Separator orientation="vertical" />
      <span>Source</span>
    </div>
  )
}

export const layoutCells: Cell[] = [
  { id: "panel-section", demo: PanelSectionCell },
  { id: "resizable", demo: ResizableCell, cols: 2 },
  { id: "scroll-area", demo: ScrollAreaCell },
  { id: "separator", demo: SeparatorCell, cols: 2 },
]
