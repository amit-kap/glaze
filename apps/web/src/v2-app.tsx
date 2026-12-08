import * as React from "react"
import { StrictMode, useEffect, useState } from "react"
import { StarIcon } from "lucide-react"

import "@fontsource-variable/figtree"
import "./app.css"
import { Button } from "@amit-kap/glaze/components/button"
import { TooltipProvider } from "@amit-kap/glaze/components/tooltip"
import { ThemeProvider, useTheme } from "@amit-kap/glaze/theme"
import { Donut } from "./donut"
import { defaultIcing, Icing, type IcingSettings } from "./icing"
import { IcingControls, useIcingSettings } from "./icing-controls"
import { links, newTab, siteLinks } from "./links"
import { flavours } from "./flavours"
import { ComponentsSection } from "./v2-components"
import { Footer } from "./v2-footer"
import { StudioSection } from "./v2-studio"
import { Hero } from "./v2-hero"
import { FlavourSection, type FlavourState } from "./v2-flavours"

/*
 * v2 of the home page, rebuilt from the top bar down. It has its own copy of
 * the top bar so it can change without touching the live page.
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

function TopBar({ icing }: { icing: IcingSettings }) {
  return (
    <div
      data-theme="glaze"
      data-testid="top-bar"
      className="poster fixed inset-x-0 top-0 z-fixed bg-background text-foreground"
    >
      <Icing settings={icing} />
      <header
        className="relative mx-auto flex w-full max-w-7xl items-center gap-1 px-5 sm:px-8"
        style={{ height: icing.barHeight }}
      >
        <a
          href="./"
          className="font-wordmark me-auto flex h-control-md items-center gap-2 rounded-control"
        >
          <Donut className="size-8" />
          Glaze
        </a>
        <nav aria-label="Main" className="hidden items-center gap-4 sm:flex">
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
    <div className="min-h-svh bg-background text-foreground">
      <TopBar icing={icing} />
      <Hero barHeight={icing.barHeight} />
      <FlavourSection state={look} onChange={changeLook} />
      <ComponentsSection />
      <StudioSection />
      <Footer />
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
