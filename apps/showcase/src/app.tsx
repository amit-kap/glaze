import * as React from "react"

import { SidebarProvider } from "@amit-kap/glaze/components/sidebar"
import { Toaster } from "@amit-kap/glaze/components/toast"
import { routeOf } from "./playground/url"
import { ready } from "./preload"
import { FOUNDATIONS } from "./shell/foundations"
import { GridPage } from "./shell/grid-page"
import { SidePanel } from "./shell/side-panel"
import { TopBar } from "./shell/top-bar"
import { ComponentView } from "./variants/component-view"
import { findPage, type Component } from "./variants/sections"

// The address of the page on screen. It follows the address bar once what the
// next page shows has loaded, so going there shows no placeholder.
let shown = typeof window === "undefined" ? "" : window.location.hash
let latest = 0

// Hash routes, so the static site needs no server rules: #/ is the overview,
// #/button is the Button page. Foundation pages work the same way.
function subscribe(callback: () => void) {
  const follow = () => {
    const turn = ++latest
    const hash = window.location.hash
    void ready(hash).then(() => {
      // A later change of address has its own turn.
      if (turn !== latest) return
      shown = hash
      callback()
    })
  }
  window.addEventListener("hashchange", follow)
  // The address may have changed before anything listened.
  if (window.location.hash !== shown) follow()
  return () => window.removeEventListener("hashchange", follow)
}

function useRoute(): {
  active: (typeof FOUNDATIONS)[number] | Component | null
  stories: boolean
} {
  const hash = React.useSyncExternalStore(
    subscribe,
    () => shown,
    // The build pre-renders the overview (scripts/prerender.mjs).
    () => ""
  )
  // What follows "?" is a playground's settings, not part of the page.
  const [id, part] = routeOf(hash)
  return {
    active: FOUNDATIONS.find((page) => page.id === id) ?? findPage(id),
    // For the tests only, on the dev server: `#/<id>/stories` shows the
    // stories of a page that has a playground. The built site has no such page.
    stories: import.meta.env.DEV && part === "stories",
  }
}

export function App() {
  const { active, stories } = useRoute()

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

  React.useLayoutEffect(() => {
    document.title = active ? `${active.name} · Glaze` : "Glaze"
    window.scrollTo(0, active ? 0 : gridTop.current)
    if (active) return
    const remember = () => {
      gridTop.current = window.scrollY
    }
    window.addEventListener("scroll", remember, { passive: true })
    return () => window.removeEventListener("scroll", remember)
  }, [active])

  return (
    // An inset slider or sidebar inside would tint the whole page.
    <SidebarProvider
      // Always on screen beside the page; on phones it is still a sheet.
      open
      shortcut={false}
      cookieName={false}
      className="flex-col has-data-[variant=inset]:bg-background"
    >
      <TopBar />
      <div className="flex flex-1">
        <SidePanel activeId={active?.id ?? null} />
        <div className="min-w-0 flex-1">
          {active && "Content" in active ? (
            <active.Content />
          ) : active ? (
            <ComponentView entry={active} stories={stories} />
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
