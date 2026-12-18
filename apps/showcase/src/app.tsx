import * as React from "react"
import { ChevronRightIcon } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amit-kap/glaze/components/collapsible"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@amit-kap/glaze/components/sidebar"
import { Toaster } from "@amit-kap/glaze/components/toast"
import { TopBar } from "./shell/top-bar"
import { DemoTile, tiles } from "./tiles"
import { ComponentView } from "./variants/component-view"
import { components, componentSections } from "./variants/registry"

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

function AppSidebar({ activeId }: { activeId: string | null }) {
  const [query, setQuery] = React.useState("")
  const needle = query.trim().toLowerCase()
  const sections = componentSections
    .map(({ title, items }) => ({
      title,
      items: items.filter((c) => c.name.toLowerCase().includes(needle)),
    }))
    .filter((section) => section.items.length > 0)

  // Sections start closed. The one holding the open page opens, so the
  // current component is always visible in the panel.
  const activeSection = componentSections.find((section) =>
    section.items.some((c) => c.id === activeId)
  )?.title
  const [opened, setOpened] = React.useState<Set<string>>(
    () => new Set(activeSection ? [activeSection] : [])
  )
  const toggle = (title: string, open: boolean) =>
    setOpened((prev) => {
      const next = new Set(prev)
      if (open) next.add(title)
      else next.delete(title)
      return next
    })
  // Adjusted during render when the page changes, not in an effect.
  const [shownSection, setShownSection] = React.useState(activeSection)
  if (activeSection !== shownSection) {
    setShownSection(activeSection)
    if (activeSection) toggle(activeSection, true)
  }

  return (
    // Under the top bar, until the side panel goes (T64).
    <Sidebar className="top-20 h-[calc(100svh-(--spacing(20)))]">
      <SidebarHeader className="gap-3 p-3">
        <SidebarInput
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter components"
          aria-label="Filter components"
        />
      </SidebarHeader>
      <SidebarContent>
        <div data-testid="component-nav">
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={activeId === null}
                    className="h-control-lg font-medium"
                    render={
                      <a
                        href="#/"
                        aria-current={activeId === null ? "page" : undefined}
                        data-testid="nav-overview"
                      />
                    }
                  >
                    Overview
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          {sections.map(({ title, items }) => (
            <Collapsible
              key={title}
              // A filter opens every matching section; otherwise each one
              // keeps its own state, starting closed.
              open={needle ? true : opened.has(title)}
              onOpenChange={(open) => toggle(title, open)}
              className="group/section"
              render={
                <SidebarGroup className="py-0 after:absolute after:inset-x-2 after:bottom-0 after:h-px after:bg-sidebar-border last:after:hidden" />
              }
            >
              <SidebarGroupLabel
                render={<CollapsibleTrigger data-testid="nav-section" />}
                className="h-control-lg w-full cursor-pointer text-body font-medium text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              >
                {title}
                <ChevronRightIcon className="ms-auto transition-transform duration-(--duration-moderate) group-data-open/section:rotate-90" />
              </SidebarGroupLabel>
              <CollapsibleContent>
                <SidebarGroupContent className="pb-2">
                  <SidebarMenu>
                    {items.map(({ id, name }) => (
                      <SidebarMenuItem key={id}>
                        <SidebarMenuButton
                          isActive={activeId === id}
                          className="text-muted-foreground"
                          render={
                            <a
                              href={`#/${id}`}
                              aria-current={
                                activeId === id ? "page" : undefined
                              }
                              data-testid="nav-item"
                              data-component={id}
                            />
                          }
                        >
                          {name}
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      </SidebarContent>
    </Sidebar>
  )
}

// The overview shows a hand-picked few; the side panel lists everything.
// Studio's Components tab still shows every tile.
const FEATURED = [
  "Button",
  "Input",
  "Select",
  "Switch",
  "Slider",
  "Tabs",
  "Chart",
  "Card",
  "Dialog",
  "Badge",
  "Avatar",
  "Color Picker",
  "Properties Panel",
  "Message",
]
const featuredTiles = FEATURED.flatMap((name) =>
  tiles.filter((tile) => tile.name === name)
)

function Overview() {
  return (
    <>
      <h1 className="sr-only">All components</h1>
      <div
        data-testid="overview-grid"
        className="grid grid-flow-dense grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
      >
        {featuredTiles.map(({ name, demo: Demo, wide }) => (
          <DemoTile key={name} name={name} wide={wide}>
            <Demo />
          </DemoTile>
        ))}
      </div>
    </>
  )
}

export function App() {
  const active = useRoute()

  React.useEffect(() => {
    document.title = active ? `${active.name} · Glaze` : "Glaze"
    window.scrollTo(0, 0)
  }, [active])

  return (
    <SidebarProvider className="flex-col">
      <TopBar
        start={
          <SidebarTrigger className="text-glaze-paper hover:bg-glaze-paper/12 hover:text-glaze-paper md:hidden" />
        }
      />
      <div className="flex flex-1">
        <AppSidebar activeId={active?.id ?? null} />
        <SidebarInset className="min-w-0">
          <main className="px-3 py-6 sm:px-6 sm:py-8">
            {active ? <ComponentView entry={active} /> : <Overview />}
          </main>
        </SidebarInset>
      </div>
      {/* The toast page mounts its own, so two never show each toast twice. */}
      {active?.id !== "toast" && <Toaster />}
    </SidebarProvider>
  )
}
