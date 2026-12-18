import * as React from "react"
import { ArrowLeftIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { buttonVariants } from "@amit-kap/glaze/components/button"
import { CodeBlock } from "@amit-kap/glaze/components/code-block"
import { Skeleton } from "@amit-kap/glaze/components/skeleton"
import { cn } from "@amit-kap/glaze/lib/utils"
import { CELL_SECTIONS } from "../cells"
import { components, loadComponent, type ComponentEntry } from "./registry"
import { StoryExample } from "./story-example"

// The arrows follow the grid, and go round at both ends.
const order = CELL_SECTIONS.flatMap(({ cells }) =>
  cells.map(({ id }) => components.find((c) => c.id === id)!)
)

// Descriptions are Markdown-lite: only `code` spans and [links](url) occur.
function Description({ text }: { text: string }) {
  return (
    <p className="max-w-150 text-body text-muted-foreground">
      {text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
        if (part.startsWith("`"))
          return (
            <code key={i} className="font-mono text-caption text-foreground">
              {part.slice(1, -1)}
            </code>
          )
        const link = part.match(/^\[(.+)\]\((.+)\)$/)
        if (link)
          return (
            <a
              key={i}
              href={link[2]}
              target="_blank"
              rel="noreferrer"
              className="rounded-item text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {link[1]}
            </a>
          )
        return part
      })}
    </p>
  )
}

function Body({ entry }: { entry: ComponentEntry }) {
  const loaded = React.use(loadComponent(entry.id))
  return (
    <div className="divide-y">
      <div className="mt-3 flex flex-col items-start gap-4 pb-10">
        {loaded.description && <Description text={loaded.description} />}
        {loaded.importLine && (
          <CodeBlock
            data-testid="import-line"
            copyLabel="Copy the import"
            className="h-8 max-w-full items-center rounded-control border bg-transparent px-1"
          >
            {loaded.importLine}
          </CodeBlock>
        )}
      </div>
      {loaded.groups.map(({ title, columns, stories }) => (
        <section
          key={title}
          data-testid="story-group"
          aria-label={title}
          className="flex flex-col gap-6 py-10"
        >
          <h2 className="text-title font-strong">{title}</h2>
          <div
            data-columns={columns}
            className={cn("grid gap-6", columns === 2 && "md:grid-cols-2")}
          >
            {stories.map((story) => (
              <StoryExample
                key={story.key}
                id={entry.id}
                entry={story}
                loaded={loaded}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

class LoadBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed)
      return (
        <p
          data-testid="variant-error"
          className="mt-8 text-body text-muted-foreground"
        >
          Couldn&apos;t load this component.
        </p>
      )
    return this.props.children
  }
}

const arrow = cn(buttonVariants({ variant: "outline", size: "icon" }))

export function ComponentView({ entry }: { entry: ComponentEntry }) {
  // The few pages that are not in the grid have nothing on either side.
  const index = order.indexOf(entry)
  const previous = order.at(index - 1)!
  const next = order[(index + 1) % order.length]

  return (
    <main className="px-4 sm:px-6">
      <div className="mx-auto max-w-224 pt-10">
        <a
          href="#/"
          className="inline-flex h-8 items-center gap-1.5 rounded-item text-body font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeftIcon className="size-4 rtl:rotate-180" />
          All components
        </a>
        <div className="mt-3 flex items-center justify-between gap-4">
          <h1 className="text-heading font-strong">{entry.name}</h1>
          {index >= 0 && (
            <div className="flex gap-1">
              <a
                href={`#/${previous.id}`}
                aria-label={`Previous: ${previous.name}`}
                className={arrow}
              >
                <ChevronLeftIcon className="rtl:rotate-180" />
              </a>
              <a
                href={`#/${next.id}`}
                aria-label={`Next: ${next.name}`}
                className={arrow}
              >
                <ChevronRightIcon className="rtl:rotate-180" />
              </a>
            </div>
          )}
        </div>
        <LoadBoundary key={entry.id}>
          <React.Suspense fallback={<Skeleton className="mt-4 h-72" />}>
            <Body entry={entry} />
          </React.Suspense>
        </LoadBoundary>
      </div>
    </main>
  )
}
