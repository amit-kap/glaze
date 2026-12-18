import * as React from "react"

import { Toaster } from "@amit-kap/glaze/components/toast"
import { GridPage } from "./shell/grid-page"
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
    <div className="flex min-h-svh flex-col">
      <TopBar />
      {active ? (
        <ComponentView entry={active} />
      ) : (
        <GridPage closed={closed} onToggle={toggle} />
      )}
      {/* The toast page mounts its own, so two never show each toast twice. */}
      {active?.id !== "toast" && <Toaster />}
    </div>
  )
}
