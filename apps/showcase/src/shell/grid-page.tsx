import { ArrowRightIcon, ChevronDownIcon } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amit-kap/glaze/components/collapsible"
import { cn } from "@amit-kap/glaze/lib/utils"
import { CELL_SECTIONS, type Cell } from "../cells"
import { components } from "../variants/registry"

const names = new Map(components.map(({ id, name }) => [id, name]))

// Six columns once there is room for them. Narrower, the cells stack in two
// columns and then one, until phones get their own layout (T67).
const COLS = { 2: "sm:col-span-2", 3: "sm:col-span-2 xl:col-span-3" }

// The link covers the whole cell and the demo lies over it: only the demo's
// own controls take the pointer, so a press anywhere else opens the page.
const controls =
  "pointer-events-none [&_:is(a,button,input,textarea,label,[tabindex],[cmdk-root],[data-slot=slider],[data-slot=chart],[data-slot=context-menu-trigger],[data-slot=carousel-content])]:pointer-events-auto"

function GridCell({ id, demo: Demo, cols, rows }: Cell) {
  return (
    <div
      data-cell={id}
      className={cn(
        "group/cell relative flex min-w-0 flex-col overflow-clip border-e border-b p-3 hover:bg-muted/50",
        cols && COLS[cols],
        rows && "row-span-2"
      )}
    >
      <a
        href={`#/${id}`}
        className="peer flex h-4 shrink-0 items-center text-caption font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
      >
        {names.get(id)}
      </a>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-e-3 top-3 flex h-4 items-center gap-1 text-caption font-medium opacity-0 transition-opacity duration-(--duration-fade-fast) ease-standard group-hover/cell:opacity-100 peer-focus-visible:opacity-100"
      >
        Open
        <ArrowRightIcon className="size-3.5" />
      </span>
      <div
        data-preview
        className={cn(
          "relative flex min-h-0 flex-1 items-center justify-center",
          controls
        )}
      >
        <Demo />
      </div>
    </div>
  )
}

/** Every component in nine sections; `closed` holds the titles that are shut. */
export function GridPage({
  closed,
  onToggle,
}: {
  closed: ReadonlySet<string>
  onToggle: (title: string, open: boolean) => void
}) {
  return (
    <main data-testid="overview-grid">
      <h1 className="sr-only">All components</h1>
      {CELL_SECTIONS.map(({ title, cells }) => (
        <Collapsible
          key={title}
          open={!closed.has(title)}
          onOpenChange={(open) => onToggle(title, open)}
          render={<section data-section={title} aria-label={title} />}
        >
          <h2>
            <CollapsibleTrigger className="group/trigger flex h-16 w-full items-center gap-2 border-b bg-muted/50 px-4 text-start outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
              <ChevronDownIcon className="size-4 text-muted-foreground transition-transform duration-(--duration-moderate) group-not-data-panel-open/trigger:-rotate-90 rtl:group-not-data-panel-open/trigger:rotate-90" />
              <span className="text-title font-strong">{title}</span>
              <span className="font-mono text-caption text-muted-foreground">
                {cells.length}
              </span>
            </CollapsibleTrigger>
          </h2>
          <CollapsibleContent>
            <div
              data-grid
              className="grid grid-flow-dense auto-rows-[--spacing(38)] grid-cols-1 sm:grid-cols-2 xl:grid-cols-6"
            >
              {cells.map((cell) => (
                <GridCell key={cell.id} {...cell} />
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      ))}
    </main>
  )
}
