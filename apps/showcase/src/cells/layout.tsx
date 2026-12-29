import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@amit-kap/glaze/components/resizable"
import { ScrollArea } from "@amit-kap/glaze/components/scroll-area"
import { Separator } from "@amit-kap/glaze/components/separator"

import type { Cells } from "./cell"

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

const versions = ["0.10.0", "0.9.0", "0.8.0", "0.7.0", "0.6.0", "0.5.0", "0.4.0", "0.3.0", "0.2.0"]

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
    </div>
  )
}

export const layoutCells = {
  resizable: { demo: ResizableCell, cols: 2 },
  "scroll-area": { demo: ScrollAreaCell, cols: 2 },
  separator: { demo: SeparatorCell, cols: 2 },
} satisfies Cells
