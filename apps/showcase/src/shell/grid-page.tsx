import { ArrowRightIcon, ChevronDownIcon } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amit-kap/glaze/components/collapsible"
import { cn } from "@amit-kap/glaze/lib/utils"
import { CELLS } from "../cells"
import { GRID, SECTIONS, type GridComponent } from "../variants/sections"

// The grid's own width sets its columns, since the side panel takes some of the
// window: six when a cell gets 248px, else four, two or one. Phones get their
// own layout later (T67).
const COLS = {
  2: "@min-[496px]/grid:col-span-2",
  3: "@min-[496px]/grid:col-span-2 @min-[1488px]/grid:col-span-3",
}

// The link covers the whole cell and the demo lies over it: only the demo's
// own controls take the pointer, so a press anywhere else opens the page.
const controls =
  "pointer-events-none [&_:is(a,button,input,textarea,label,[tabindex],[cmdk-root],[data-slot=slider],[data-slot=chart],[data-slot=context-menu-trigger],[data-slot=carousel-content])]:pointer-events-auto"

function GridCell({ id, name }: GridComponent) {
  const { demo: Demo, cols, rows } = CELLS[id]
  return (
    <div
      data-cell={id}
      className={cn(
        "group/cell relative flex min-w-0 flex-col overflow-clip border-e border-b p-7 hover:bg-muted/50",
        cols && COLS[cols],
        rows && "row-span-2",
        // In four columns this leaves the cells after it no hole to skip.
        id === "command" &&
          "@min-[992px]/grid:col-start-3 @min-[1488px]/grid:col-start-auto"
      )}
    >
      <a
        href={`#/${id}`}
        className="group/name flex h-4 shrink-0 items-center gap-1 text-caption font-medium text-muted-foreground transition-colors duration-(--duration-fade-fast) ease-standard outline-none group-hover/cell:text-foreground after:absolute after:inset-0 focus-visible:text-foreground focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
      >
        {name}
        <ArrowRightIcon
          aria-hidden="true"
          className="size-3.5 opacity-0 transition-opacity duration-(--duration-fade-fast) ease-standard group-hover/cell:opacity-100 group-focus-visible/name:opacity-100 rtl:rotate-180"
        />
      </a>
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
    <main data-testid="overview-grid" className="px-4 pt-6 pb-20 sm:px-6">
      <h1 className="sr-only">All components</h1>
      <div
        data-column
        className="@container/grid mx-auto max-w-384 overflow-clip rounded-container border"
      >
        {/* The last cells' own lines fall under the frame's. */}
        <div className="-me-px -mb-px">
          {SECTIONS.map(({ title, ids }) => (
            <Collapsible
              key={title}
              open={!closed.has(title)}
              onOpenChange={(open) => onToggle(title, open)}
              render={<section data-section={title} aria-label={title} />}
            >
              <h2>
                <CollapsibleTrigger className="group/trigger bg-glaze-ink/5 hover:bg-glaze-ink/10 dark:bg-glaze-ink/25 dark:hover:bg-glaze-ink/40 flex h-16 w-full items-center gap-2 border-b px-7 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
                  <ChevronDownIcon className="size-4 text-muted-foreground transition-transform duration-(--duration-moderate) group-not-data-panel-open/trigger:-rotate-90 rtl:group-not-data-panel-open/trigger:rotate-90" />
                  <span className="text-title font-strong">{title}</span>
                  <span className="font-mono text-caption text-muted-foreground">
                    {ids.length}
                  </span>
                </CollapsibleTrigger>
              </h2>
              <CollapsibleContent>
                {/* The frame's line closes the last row, empty places included. */}
                <div className="overflow-clip border-b">
                  <div
                    data-grid
                    className="-mb-px grid grid-flow-dense auto-rows-[--spacing(46)] grid-cols-1 @min-[496px]/grid:grid-cols-2 @min-[992px]/grid:grid-cols-4 @min-[1488px]/grid:grid-cols-6"
                  >
                    {GRID.filter(({ section }) => section === title).map(
                      (component) => (
                        <GridCell key={component.id} {...component} />
                      )
                    )}
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      </div>
    </main>
  )
}
