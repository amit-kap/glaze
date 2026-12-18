import * as React from "react"

import { SidebarProvider } from "@amit-kap/glaze/components/sidebar"
import { Toaster } from "@amit-kap/glaze/components/toast"
import { GridPage } from "./shell/grid-page"
import { SidePanel } from "./shell/side-panel"
import { TopBar } from "./shell/top-bar"
import { ComponentView } from "./variants/component-view"
import { components } from "./variants/registry"

// Hash routes, so the static site needs no server rules: #/ is the overview,
// #/button is the Button page.
function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback)
  return () => window.removeEventListener("hashchange", callback)
}

function useRoute() {
  const hash = React.useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    // The build pre-renders the overview (scripts/prerender.mjs).
    () => ""
  )
  const id = hash.replace(/^#\/?/, "").split("/")[0]
  return components.find((c) => c.id === id) ?? null
}

function scrollToSection(title: string, behavior: ScrollBehavior) {
  document
    .querySelector(`[data-section="${title}"]`)
    ?.scrollIntoView({ behavior })
}

export function App() {
  const active = useRoute()

  // The grid keeps its place and its closed sections while a component's page
  // is open, so going back lands where you left.
  const [closed, setClosed] = React.useState<ReadonlySet<string>>(new Set())
  const gridTop = React.useRef(0)
  const toggle = (title: string, open: boolean) =>
    setClosed((prev) => {
      const next = new Set(prev)
      if (open) next.delete(title)
      else next.add(title)
      return next
    })

  // A section chosen on a component's page waits here for the grid.
  const waiting = React.useRef<string | null>(null)
  const goToSection = (title: string) => {
    toggle(title, true)
    if (active) {
      waiting.current = title
      window.location.hash = "#/"
      return
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    scrollToSection(title, still ? "instant" : "smooth")
  }

  React.useLayoutEffect(() => {
    document.title = active ? `${active.name} · Glaze` : "Glaze"
    window.scrollTo(0, active ? 0 : gridTop.current)
    if (active) return
    if (waiting.current) scrollToSection(waiting.current, "instant")
    waiting.current = null
    const remember = () => {
      gridTop.current = window.scrollY
    }
    window.addEventListener("scroll", remember, { passive: true })
    return () => window.removeEventListener("scroll", remember)
  }, [active])

  return (
    // An inset slider or sidebar inside would tint the whole page.
    <SidebarProvider className="flex-col has-data-[variant=inset]:bg-background">
      <TopBar />
      <div className="flex flex-1">
        <SidePanel activeId={active?.id ?? null} onSelect={goToSection} />
        <div className="min-w-0 flex-1">
          {active ? (
            <ComponentView entry={active} />
          ) : (
            <GridPage closed={closed} onToggle={toggle} />
          )}
        </div>
      </div>
      {/* The toast page mounts its own, so two never show each toast twice. */}
      {active?.id !== "toast" && <Toaster />}
    </SidebarProvider>
  )
}
