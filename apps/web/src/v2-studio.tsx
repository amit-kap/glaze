import { ArrowUpRightIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import studioShot from "./assets/studio.jpg"
import { links } from "./links"

/*
 * v2's Studio section: what Studio does in three steps, beside the editor
 * itself in a browser frame like the flavours preview. The shot opens Studio.
 */

const steps = [
  "Start from Nova, Folio or Volt.",
  "Tune colour, type, corners and motion on the real components.",
  "Export one config file and apply it with a command.",
]

/** What Studio is, in three steps. */
export function StudioText() {
  return (
    <div className="flex flex-col items-start gap-8">
      <div className="flex flex-col gap-4">
        <h2 className="text-hero font-medium text-balance">
          Mix your own in Studio.
        </h2>
        {/* One sentence a line, so a wrap never lands mid-thought. */}
        <p className="text-hero-body text-balance text-muted-foreground">
          <span className="block">Studio is the theme editor for Glaze.</span>
          <span className="block">
            It runs in the browser and keeps your themes there.
          </span>
        </p>
      </div>
      <ol className="flex w-full flex-col">
        {steps.map((step, index) => (
          <li
            key={step}
            className="text-hero-body flex items-baseline gap-4 border-t py-4"
          >
            <span className="font-mono text-caption text-muted-foreground tabular-nums">
              0{index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <Button
        size="lg"
        className="h-12 px-6 text-title"
        nativeButton={false}
        render={<a href={links.studio} data-umami-event="glaze-studio-open" />}
      >
        Open Studio
        <ArrowUpRightIcon />
      </Button>
    </div>
  )
}

/** The editor itself in a browser frame; it opens Studio. */
export function StudioShot() {
  return (
    <a
      href={links.studio}
      data-umami-event="glaze-studio-shot"
      aria-label="Open Studio"
      className="group/shot block overflow-hidden rounded-container border bg-background shadow-floating outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex h-10 items-center gap-2 border-b px-4">
        <span className="size-2.5 rounded-pill bg-border" />
        <span className="size-2.5 rounded-pill bg-border" />
        <span className="size-2.5 rounded-pill bg-border" />
        <code className="ms-3 font-mono text-caption text-muted-foreground">
          glaze.amitkap.com/studio
        </code>
      </div>
      <img
        src={studioShot}
        alt="Glaze Studio: a theme being edited beside a live preview of the components"
        width={2160}
        height={1350}
        loading="lazy"
        className="w-full transition-transform duration-(--duration-moderate) ease-standard group-hover/shot:scale-[1.02]"
      />
    </a>
  )
}

export function StudioSection() {
  return (
    <section
      aria-label="Glaze Studio"
      className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <StudioText />
      <StudioShot />
    </section>
  )
}
