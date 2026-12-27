import * as React from "react"
import { StrictMode, useEffect, useState } from "react"
import { ArrowUpRightIcon, StarIcon } from "lucide-react"

import "@fontsource-variable/figtree"
import "@fontsource-variable/fredoka"
import "./app.css"
import "./factory.css"
import { Button } from "@amit-kap/glaze/components/button"
import { TooltipProvider } from "@amit-kap/glaze/components/tooltip"
import { ThemeProvider, useTheme } from "@amit-kap/glaze/theme"
import { Mark } from "./mark"
import { defaultIcing, Icing, type IcingSettings } from "./icing"
import { IcingControls, useIcingSettings } from "./icing-controls"
import { links, newTab, siteLinks } from "./links"
import { flavours } from "./flavours"
import { Closing } from "./factory-closing"
import { ComponentsSection } from "./factory-components"
import { FlavourSection } from "./factory-flavours"
import { StudioSection } from "./factory-studio"
import { Install } from "./install"
import { useScene } from "./use-scene"
import type { FlavourState } from "./v2-flavours"

/*
 * The home page. The donut factory is its hero, and every section below has
 * one thing from the factory in it.
 *
 * It is laid out for 1440px and up, and never gets narrower: a smaller window
 * scrolls sideways, and a phone shows it scaled down (index.html).
 */

/** The repo's star count from GitHub's public API; null until it loads. */
function useStars() {
  const [stars, setStars] = useState<number | null>(null)
  useEffect(() => {
    const repo = new URL(links.github).pathname
    fetch(`https://api.github.com/repos${repo}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setStars(data?.stargazers_count ?? null))
      .catch(() => {})
  }, [])
  return stars
}

const compact = new Intl.NumberFormat("en", { notation: "compact" })

/** A link to the repo that reads like GitHub's own star button. */
function Stars() {
  const stars = useStars()
  return (
    <Button
      variant="outline"
      nativeButton={false}
      render={
        <a href={links.github} data-umami-event="glaze-github" {...newTab} />
      }
      className="font-normal"
    >
      <StarIcon />
      Star
      {stars !== null && (
        <span className="border-s ps-2 tabular-nums">
          {compact.format(stars)}
        </span>
      )}
    </Button>
  )
}

// It sticks rather than being fixed, so that it scrolls sideways with the page.
function TopBar({ icing }: { icing: IcingSettings }) {
  return (
    <div className="sticky top-0 z-fixed h-0">
      <div
        data-theme="glaze"
        data-testid="top-bar"
        className="poster absolute inset-x-0 top-0 bg-background text-foreground"
      >
        <Icing settings={icing} />
        <header
          className="relative mx-auto flex w-full max-w-7xl items-center gap-1 px-8"
          style={{ height: icing.barHeight }}
        >
          <a
            href="./"
            className="font-wordmark me-auto flex h-control-md items-center gap-2 rounded-control"
          >
            <Mark className="size-8" />
            Glaze
          </a>
          <nav aria-label="Main" className="flex items-center gap-4">
            {siteLinks.map(({ label, href, event }) => (
              <Button
                key={label}
                variant="ghost"
                className="font-normal"
                nativeButton={false}
                render={<a href={href} data-umami-event={event} {...newTab} />}
              >
                {label}
              </Button>
            ))}
            <Stars />
          </nav>
        </header>
      </div>
    </div>
  )
}

const makeFactory = async (host: HTMLElement) =>
  (await import("./factory-scene")).createFactory(host)

function Hero({ barHeight }: { barHeight: number }) {
  const [host] = useScene("factory", makeFactory)
  return (
    <section
      data-testid="home-hero"
      className="factory-hero relative isolate h-svh min-h-200 overflow-hidden"
      style={{ paddingTop: barHeight }}
    >
      <div ref={host} className="pointer-events-none absolute inset-0 -z-10" />
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 items-center gap-12 px-8 pt-40 pb-24">
        <div className="flex flex-col items-start gap-6">
          <h1 className="text-display">
            <span className="block">The style layer </span>
            <span className="block">for your </span>
            <span className="block">components.</span>
          </h1>
          <p className="text-hero-body max-w-md text-balance text-muted-foreground">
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
                  {...newTab}
                />
              }
            >
              Browse components
              <ArrowUpRightIcon data-icon="inline-end" />
            </Button>
            <Button
              size="lg"
              className="hero-second h-12 px-6 text-title"
              variant="secondary"
              nativeButton={false}
              render={
                <a
                  href={links.studio}
                  data-testid="link-studio"
                  data-umami-event="glaze-hero-studio"
                  {...newTab}
                />
              }
            >
              Open Studio
              <ArrowUpRightIcon data-icon="inline-end" />
            </Button>
          </div>
          <Install />
        </div>
      </div>
    </section>
  )
}

// The icing panel is for tuning only: add ?icing to the URL to open it.
// Without it the page draws the defaults, whatever this browser saved.
const tuning =
  typeof location !== "undefined" &&
  new URLSearchParams(location.search).has("icing")

function Page() {
  const [saved, setIcing] = useIcingSettings()
  const icing = tuning ? saved : defaultIcing
  const { setTheme } = useTheme()
  const [look, setLook] = React.useState<FlavourState>({
    flavour: flavours[0],
    radius: flavours[0].radius,
  })

  // Glaze derives every corner token from --radius on <html>, so the Corners
  // setting goes there too. A layout effect, so a flavour wipe's new
  // snapshot already has it.
  React.useLayoutEffect(() => {
    document.documentElement.style.setProperty("--radius", `${look.radius}rem`)
  }, [look.radius])

  // The flavour is the page's theme; the top bar keeps the brand.
  function changeLook(next: FlavourState) {
    setLook(next)
    setTheme(next.flavour.id)
  }

  return (
    // 16px under 1440, so that a scroll bar never makes that width scroll.
    <div className="min-h-svh min-w-356 overflow-x-clip bg-background text-foreground">
      <TopBar icing={icing} />
      <Hero barHeight={icing.barHeight} />
      <FlavourSection state={look} onChange={changeLook} />
      <ComponentsSection />
      <StudioSection />
      <Closing />
      {tuning && <IcingControls settings={icing} onChange={setIcing} />}
    </div>
  )
}

/** The whole home page, as the client hydrates it and the build pre-renders it. */
export function Site() {
  return (
    <StrictMode>
      <ThemeProvider defaultTheme="glaze" defaultMode="dark" storageKey={false}>
        <TooltipProvider>
          <Page />
        </TooltipProvider>
      </ThemeProvider>
    </StrictMode>
  )
}
