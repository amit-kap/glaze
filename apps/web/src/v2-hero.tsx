import * as React from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { Conveyor } from "./conveyor"
import { installCommand, links } from "./links"

/*
 * v2's hero, in Glaze defaults only. It starts right under the top bar's flat
 * edge, so the icing drips over its top; the content sits below the longest
 * drips.
 */

/** The install command with its copy button; `onCopy` hears of a copy. */
export function Install({ onCopy }: { onCopy?: () => void }) {
  const [copied, setCopied] = React.useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(installCommand)
      setCopied(true)
      onCopy?.()
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard blocked: the command stays selectable.
    }
  }
  return (
    <div
      data-testid="install-command"
      className="flex h-control-lg w-fit max-w-full items-center gap-2 rounded-control border ps-3 pe-1"
    >
      <code className="min-w-0 truncate font-mono select-all">
        {installCommand}
      </code>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Copy install command"
        onClick={copy}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
    </div>
  )
}

export function Hero({ barHeight }: { barHeight: number }) {
  return (
    <section
      data-testid="home-hero"
      className="relative isolate"
      style={{ paddingTop: barHeight }}
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pt-40 pb-24 sm:px-8 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <h1 className="max-w-3xl text-display font-medium text-balance">
            The style layer for your components.
          </h1>
          <p className="text-hero-body max-w-xl text-muted-foreground">
            A React component library where every colour, corner and typeface is
            a setting. Change one and every component follows.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              size="lg"
              className="h-12 px-6 text-title"
              nativeButton={false}
              render={
                <a
                  href={links.showcase}
                  data-testid="link-showcase"
                  data-umami-event="glaze-hero-showcase"
                />
              }
            >
              Browse components
            </Button>
            <Button
              size="lg"
              className="h-12 px-6 text-title"
              variant="secondary"
              nativeButton={false}
              render={
                <a
                  href={links.studio}
                  data-testid="link-studio"
                  data-umami-event="glaze-hero-studio"
                />
              }
            >
              Open Studio
            </Button>
          </div>
          <Install />
        </div>
        <Conveyor className="w-full text-muted-foreground" />
      </div>
    </section>
  )
}
