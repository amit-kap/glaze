import * as React from "react"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { CopyIcon, StarIcon } from "lucide-react"

import "@fontsource-variable/figtree"
import "./app.css"
import { Button } from "@amit-kap/glaze/components/button"
import { TooltipProvider } from "@amit-kap/glaze/components/tooltip"
import { ThemeProvider } from "@amit-kap/glaze/theme"
import { cn } from "@amit-kap/glaze/lib/utils"
import type { Item } from "./factory-layout"
import { Panel, useLayout } from "./factory-panel"
import { createFactory } from "./factory-scene"
import { defaultIcing, Icing } from "./icing"
import { installCommand, links, siteLinks } from "./links"
import { Mark } from "./mark"

/*
 * Dev only: the donut factory behind a copy of the home page's top bar and
 * hero text, so the frame is judged with the words on it.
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
  const [layout, setLayout] = useLayout()
  const [item, setItem] = React.useState<Item>("scooter")
  const [open, setOpen] = React.useState(true)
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
      <div ref={scene} className="absolute inset-0 -z-10" />
      {/* The live hero's text, exactly (v2-hero.tsx). While the scene is being
          arranged, drags go through it. */}
      <div
        className={cn(
          "mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pt-40 pb-24 sm:px-8 lg:grid-cols-2",
          open
            ? "pointer-events-none *:pointer-events-none [&_*]:pointer-events-none"
            : "pointer-events-none *:pointer-events-auto"
        )}
      >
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
              render={<a href={links.showcase} />}
            >
              Browse components
            </Button>
            <Button
              size="lg"
              className="h-12 px-6 text-title"
              variant="secondary"
              nativeButton={false}
              render={<a href={links.studio} />}
            >
              Open Studio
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
        item={item}
        setItem={setItem}
        open={open}
        setOpen={setOpen}
      />
    </section>
  )
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="glaze" defaultMode="dark" storageKey={false}>
      <TooltipProvider>
        <div className="min-h-svh bg-background text-foreground">
          <TopBar />
          <Hero />
        </div>
      </TooltipProvider>
    </ThemeProvider>
  </StrictMode>
)
