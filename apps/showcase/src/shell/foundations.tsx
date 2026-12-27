import * as React from "react"

import { CodeBlock } from "@amit-kap/glaze/components/code-block"
import { Skeleton } from "@amit-kap/glaze/components/skeleton"
import { cn } from "@amit-kap/glaze/lib/utils"
import { Playground } from "../playground/playground"
import { loadPlayground } from "../playground/registry"
import { ErrorBoundary } from "../variants/error-boundary"
import { STUDIO_URL } from "./links"

function Page({
  title,
  wide = false,
  children,
}: {
  title: string
  /** The width of a playground page. */
  wide?: boolean
  children: React.ReactNode
}) {
  return (
    <main className="px-4 pb-20 sm:px-6">
      <div className={cn("mx-auto pt-10", wide ? "max-w-320" : "max-w-224")}>
        <h1 className="text-heading font-strong">{title}</h1>
        <div className="mt-8 divide-y">{children}</div>
      </div>
    </main>
  )
}

function Block({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section aria-label={title} className="flex flex-col gap-4 py-8 first:pt-0">
      <h2 className="text-title font-strong">{title}</h2>
      {children}
    </section>
  )
}

function Command({ children }: { children: string }) {
  return (
    <CodeBlock
      copyLabel="Copy"
      className="h-8 max-w-full items-center rounded-control border bg-transparent px-1"
    >
      {children}
    </CodeBlock>
  )
}

const link =
  "rounded-item text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"

function Introduction() {
  return (
    <Page title="Introduction">
      <div className="pb-8">
        <p className="max-w-150 text-body text-muted-foreground">
          Glaze is a React component library built on shadcn/ui and Base UI.
          Every color, corner, size, font, shadow and motion value is a CSS
          custom property, so one set of settings restyles everything.
        </p>
      </div>
      <Block title="Install">
        <p className="text-body text-muted-foreground">
          Needs React 19 and Tailwind CSS 4.
        </p>
        <div className="flex flex-col items-start gap-2">
          <Command>npx @amit-kap/glaze init</Command>
        </div>
      </Block>
      <Block title="Use">
        <div className="flex flex-col items-start gap-2">
          <Command>
            {'import { Button } from "@amit-kap/glaze/components/button"'}
          </Command>
        </div>
      </Block>
      <Block title="Theme">
        <p className="max-w-150 text-body text-muted-foreground">
          Edit a theme in{" "}
          <a
            href={STUDIO_URL}
            target="_blank"
            rel="noreferrer"
            className={link}
          >
            Glaze Studio
          </a>
          , export its config, then apply it.
        </p>
        <div className="flex flex-col items-start gap-2">
          <Command>npx @amit-kap/glaze init --config glaze.config.json</Command>
        </div>
      </Block>
    </Page>
  )
}

// Written out in full, so Tailwind finds each class.
const COLORS: [string, [token: string, fill: string][]][] = [
  [
    "Surfaces",
    [
      ["background", "bg-background"],
      ["card", "bg-card"],
      ["popover", "bg-popover"],
      ["muted", "bg-muted"],
      ["accent", "bg-accent"],
      ["secondary", "bg-secondary"],
      ["sidebar", "bg-sidebar"],
    ],
  ],
  [
    "Text",
    [
      ["foreground", "bg-foreground"],
      ["muted-foreground", "bg-muted-foreground"],
    ],
  ],
  [
    "Actions",
    [
      ["primary", "bg-primary"],
      ["primary-foreground", "bg-primary-foreground"],
      ["brand", "bg-brand"],
      ["destructive", "bg-destructive"],
    ],
  ],
  [
    "Lines",
    [
      ["border", "bg-border"],
      ["input", "bg-input"],
      ["ring", "bg-ring"],
    ],
  ],
  [
    "Status",
    [
      ["success", "bg-success"],
      ["warning", "bg-warning"],
      ["status-info", "bg-status-info"],
      ["status-progress", "bg-status-progress"],
      ["status-neutral", "bg-status-neutral"],
    ],
  ],
  [
    "Charts",
    [
      ["chart-1", "bg-chart-1"],
      ["chart-2", "bg-chart-2"],
      ["chart-3", "bg-chart-3"],
      ["chart-4", "bg-chart-4"],
      ["chart-5", "bg-chart-5"],
    ],
  ],
  [
    "Marks",
    [
      ["mark-1", "bg-mark-1"],
      ["mark-2", "bg-mark-2"],
    ],
  ],
]

function Colors() {
  return (
    <Page title="Colors" wide>
      <Top id="colors" />
      {COLORS.map(([title, swatches]) => (
        <Block key={title} title={title}>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {swatches.map(([token, fill]) => (
              <li key={token} className="flex flex-col gap-2">
                <span
                  data-swatch={token}
                  className={cn("h-16 rounded-control border", fill)}
                />
                <code
                  dir="ltr"
                  className="font-mono text-caption text-muted-foreground"
                >
                  --{token}
                </code>
              </li>
            ))}
          </ul>
        </Block>
      ))}
    </Page>
  )
}

const FAMILIES = [
  ["Sans", "font-sans"],
  ["Heading", "font-heading"],
  ["Mono", "font-mono"],
]
const SIZES = [
  ["Display", "text-display"],
  ["Heading", "text-heading"],
  ["Title", "text-title"],
  ["Body", "text-body"],
  ["Caption", "text-caption"],
  ["Micro", "text-micro"],
]
const WEIGHTS = [
  ["Normal", "font-normal"],
  ["Medium", "font-medium"],
  ["Strong", "font-strong"],
]
const SAMPLE = "The quick brown fox jumps over the lazy dog"

function Specimens({ rows, base }: { rows: string[][]; base?: string }) {
  return (
    <ul className="divide-y rounded-container border">
      {rows.map(([name, className]) => (
        <li
          key={name}
          className="flex flex-wrap items-baseline gap-x-6 gap-y-2 p-4"
        >
          <div className="flex w-32 flex-col">
            <span className="text-body font-medium">{name}</span>
            <code
              dir="ltr"
              className="font-mono text-caption text-muted-foreground"
            >
              {className}
            </code>
          </div>
          <span className={cn("min-w-0 flex-1", base, className)}>
            {SAMPLE}
          </span>
        </li>
      ))}
    </ul>
  )
}

// The playground on top of a foundation page, from specs/<id>.tsx.
function Loaded({ id }: { id: string }) {
  return <Playground id={id} spec={React.use(loadPlayground(id))} />
}

function Top({ id }: { id: string }) {
  return (
    <div className="pb-8">
      <ErrorBoundary message="Couldn't load the playground.">
        <React.Suspense
          fallback={<Skeleton data-testid="page-loading" className="h-120" />}
        >
          <Loaded id={id} />
        </React.Suspense>
      </ErrorBoundary>
    </div>
  )
}

function Typography() {
  return (
    <Page title="Typography" wide>
      <Top id="typography" />
      <Block title="Families">
        <Specimens rows={FAMILIES} base="text-title" />
      </Block>
      <Block title="Sizes">
        <Specimens rows={SIZES} />
      </Block>
      <Block title="Weights">
        <Specimens rows={WEIGHTS} base="text-title" />
      </Block>
    </Page>
  )
}

/** The pages above the components, in the side panel's order. */
export const FOUNDATIONS = [
  { id: "introduction", name: "Introduction", Content: Introduction },
  { id: "colors", name: "Colors", Content: Colors },
  { id: "typography", name: "Typography", Content: Typography },
]
