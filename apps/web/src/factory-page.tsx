import * as React from "react"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { ArrowUpRightIcon, CopyIcon, StarIcon } from "lucide-react"

import "@fontsource-variable/figtree"
import "@fontsource-variable/fredoka"
import "./app.css"
import "./factory.css"
import { Button } from "@amit-kap/glaze/components/button"
import { TooltipProvider } from "@amit-kap/glaze/components/tooltip"
import { ThemeProvider, useTheme } from "@amit-kap/glaze/theme"
import { cn } from "@amit-kap/glaze/lib/utils"
import { Closing } from "./factory-closing"
import { ComponentsSection } from "./factory-components"
import { FlavourSection } from "./factory-flavours"
import type { Item } from "./factory-layout"
import { Panel, useLayout } from "./factory-panel"
import { createFactory } from "./factory-scene"
import { StudioSection } from "./factory-studio"
import { flavours } from "./flavours"
import { defaultIcing, Icing } from "./icing"
import { installCommand, links, newTab, siteLinks } from "./links"
import { Mark } from "./mark"
import type { FlavourState } from "./v2-flavours"

/*
 * Dev only: the next home page. The donut factory is its hero, and every
 * section below has one thing from the factory in it.
 */

// The lone drip on the left only where it hangs beside the headline, and
// shorter drips on a phone.
const drips = defaultIcing.drips.map((drip) => ({
  ...drip,
  on: drip.on && (innerWidth >= 1280 || drip.offset < 1000),
}))
const icing =
  innerWidth < 640
    ? {
        ...defaultIcing,
        scale: 0.35,
        drips: drips.map((drip) => ({
          ...drip,
          length: Math.min(drip.length, 80),
        })),
      }
    : { ...defaultIcing, drips }

function TopBar() {
  return (
    <div
      data-theme="glaze"
      className="poster fixed inset-x-0 top-0 z-fixed bg-background text-foreground"
    >
      <Icing settings={icing} />
      <header
        className="relative mx-auto flex w-full max-w-7xl items-center gap-1 px-5 sm:px-8"
        style={{ height: defaultIcing.barHeight }}
      >
        <a
          href="./"
          className="font-wordmark me-auto flex h-control-md items-center gap-2 rounded-control"
        >
          <Mark className="size-8" />
          Glaze
        </a>
        <nav aria-label="Main" className="hidden items-center gap-4 sm:flex">
          {siteLinks.map(({ label, href }) => (
            <Button
              key={label}
              variant="ghost"
              className="font-normal"
              nativeButton={false}
              render={<a href={href} />}
            >
              {label}
            </Button>
          ))}
          <Button
            variant="outline"
            className="font-normal"
            nativeButton={false}
            render={<a href={links.github} />}
          >
            <StarIcon />
            Star
          </Button>
        </nav>
      </header>
    </div>
  )
}

function Hero() {
  const scene = React.useRef<HTMLDivElement>(null)
  const factory = React.useRef<ReturnType<typeof createFactory>>(null)
  const [layout, setLayout, screen] = useLayout()
  const [item, setItem] = React.useState<Item>("scooter")
  const [open, setOpen] = React.useState(false)
  const latest = React.useRef(layout)
  React.useEffect(() => {
    latest.current = layout
    factory.current?.place(layout)
  }, [layout])
  React.useEffect(() => {
    const made = createFactory(scene.current!, latest.current, {
      pick: setItem,
      moveItem: (name, to) =>
        setLayout((l) => ({
          ...l,
          items: { ...l.items, [name]: { ...l.items[name], ...to } },
        })),
      moveScene: (x, y) =>
        setLayout((l) => ({ ...l, scene: { ...l.scene, x, y } })),
    })
    factory.current = made
    // Lets a script look at one moment: factory.show(1.98).
    Object.assign(window, { factory: made })
    return () => {
      factory.current = null
      made.dispose()
    }
  }, [setLayout])
  return (
    <section
      className="relative isolate h-svh min-h-200 overflow-hidden"
      style={{ paddingTop: defaultIcing.barHeight }}
    >
      <div
        ref={scene}
        className={cn(
          "absolute inset-0 -z-10",
          // The scene can only be dragged while it is being arranged.
          !open && "pointer-events-none"
        )}
      />
      {/* The live hero's words (v2-hero.tsx), bigger, in three set lines. While
          the scene is being arranged, drags go through it. */}
      <div
        className={cn(
          "mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pt-40 pb-24 sm:px-8 lg:grid-cols-2",
          open
            ? "pointer-events-none *:pointer-events-none [&_*]:pointer-events-none"
            : "pointer-events-none *:pointer-events-auto"
        )}
      >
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
              render={<a href={links.showcase} {...newTab} />}
            >
              Browse components
              <ArrowUpRightIcon data-icon="inline-end" />
            </Button>
            <Button
              size="lg"
              className="hero-second h-12 px-6 text-title"
              variant="secondary"
              nativeButton={false}
              render={<a href={links.studio} {...newTab} />}
            >
              Open Studio
              <ArrowUpRightIcon data-icon="inline-end" />
            </Button>
          </div>
          <div className="flex h-control-lg w-fit max-w-full items-center gap-2 rounded-control border ps-3 pe-1">
            <code className="min-w-0 truncate font-mono select-all">
              {installCommand}
            </code>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Copy install command"
            >
              <CopyIcon />
            </Button>
          </div>
        </div>
      </div>
      <Panel
        layout={layout}
        setLayout={setLayout}
        screen={screen}
        item={item}
        setItem={setItem}
        open={open}
        setOpen={setOpen}
      />
    </section>
  )
}

function Page() {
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
    <div className="min-h-svh overflow-x-clip bg-background text-foreground">
      <TopBar />
      <Hero />
      <FlavourSection state={look} onChange={changeLook} />
      <ComponentsSection />
      <StudioSection />
      <Closing />
    </div>
  )
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="glaze" defaultMode="dark" storageKey={false}>
      <TooltipProvider>
        <Page />
      </TooltipProvider>
    </ThemeProvider>
  </StrictMode>
)
