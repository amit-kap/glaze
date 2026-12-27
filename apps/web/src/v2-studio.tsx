import { ArrowUpRightIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { links } from "./links"

/*
 * The words of the Studio section: what Studio does in three steps.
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
