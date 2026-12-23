import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { buttonVariants } from "@amit-kap/glaze/components/button"
import { CodeBlock } from "@amit-kap/glaze/components/code-block"
import { Skeleton } from "@amit-kap/glaze/components/skeleton"
import { cn } from "@amit-kap/glaze/lib/utils"
import { Playground } from "../playground/playground"
import { hasPlayground, loadPlayground } from "../playground/registry"
import { ErrorBoundary } from "./error-boundary"
import { loadComponent } from "./registry"
import { GRID, type Component } from "./sections"
import { StoryExample } from "./story-example"

// Descriptions are Markdown-lite: only `code` spans and [links](url) occur.
function Description({ text }: { text: string }) {
  return (
    <p className="max-w-150 text-body text-muted-foreground">
      {text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
        if (part.startsWith("`"))
          return (
            <code
              key={i}
              dir="ltr"
              className="font-mono text-caption text-foreground"
            >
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

function Body({
  entry,
  playground,
}: {
  entry: Component
  playground: boolean
}) {
  const loaded = React.use(loadComponent(entry.id))
  const spec = playground ? React.use(loadPlayground(entry.id)) : null
  const description = loaded.meta.parameters?.docs?.description?.component
  const groups = loaded.groups.map(({ title, columns, stories }) => (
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
            meta={loaded.meta}
          />
        ))}
      </div>
    </section>
  ))
  return (
    <div>
      <div className="mt-3 flex flex-col items-start gap-4 pb-10">
        {description && <Description text={description} />}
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
      {spec ? (
        <Playground id={entry.id} spec={spec} />
      ) : (
        <div className="divide-y [&>:first-child]:pt-0">{groups}</div>
      )}
    </div>
  )
}

// `cn` settles the classes that the variants set twice.
const arrow = cn(buttonVariants({ variant: "outline", size: "icon" }))

export function ComponentView({
  entry,
  stories,
}: {
  entry: Component
  /** The stories in place of the playground (app.tsx). */
  stories: boolean
}) {
  const playground = !stories && hasPlayground(entry.id)
  // The few pages that are not in the grid have nothing on either side.
  const index = GRID.findIndex(({ id }) => id === entry.id)
  // The arrows follow the grid, and go round at both ends.
  const previous = GRID.at(index - 1)!
  const next = GRID[(index + 1) % GRID.length]

  return (
    <main className="px-4 sm:px-6">
      <div
        className={cn(
          "mx-auto pt-10",
          playground ? "max-w-320 pb-10" : "max-w-224"
        )}
      >
        <div className="flex items-center justify-between gap-4">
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
        <ErrorBoundary
          key={entry.id}
          message="Couldn't load this component."
          className="mt-8"
        >
          <React.Suspense
            fallback={
              <Skeleton data-testid="page-loading" className="mt-4 h-72" />
            }
          >
            <Body entry={entry} playground={playground} />
          </React.Suspense>
        </ErrorBoundary>
      </div>
    </main>
  )
}
