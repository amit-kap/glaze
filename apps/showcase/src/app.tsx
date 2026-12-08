import * as React from "react"
import {
  ArrowUpRightIcon,
  ChevronRightIcon,
  MoonIcon,
  SunIcon,
} from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amit-kap/glaze/components/collapsible"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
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
import { useTheme } from "@amit-kap/glaze/theme"
import { DemoTile, tiles } from "./tiles"
import { ComponentView } from "./variants/component-view"
import { components, componentSections } from "./variants/registry"

// On the built site the apps are sibling folders; in development each runs on
// its own dev server, on its default port.
const dev = import.meta.env.DEV
const HOME_URL =
  import.meta.env.VITE_HOME_URL ?? (dev ? "http://localhost:5173/" : "../")
const STUDIO_URL =
  import.meta.env.VITE_STUDIO_URL ??
  (dev ? "http://localhost:5186/" : "../studio/")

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

function ModeToggle() {
  const { resolvedMode, setMode } = useTheme()
  const dark = resolvedMode === "dark"
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setMode(dark ? "light" : "dark")}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </Button>
  )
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
    <Sidebar>
      <SidebarHeader className="gap-3 p-3">
        <a
          href={HOME_URL}
          className="px-2 pt-1 text-heading font-strong text-sidebar-foreground"
        >
          Glaze
        </a>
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
      <SidebarFooter className="flex-row items-center justify-between p-3">
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<a href={STUDIO_URL} target="_blank" rel="noreferrer" />}
        >
          Glaze Studio
          <ArrowUpRightIcon data-icon="inline-end" />
        </Button>
        <ModeToggle />
      </SidebarFooter>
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
    <SidebarProvider>
      <AppSidebar activeId={active?.id ?? null} />
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-sticky flex h-12 items-center gap-2 bg-background px-3 md:hidden">
          <SidebarTrigger />
          <span className="text-body font-strong">
            {active?.name ?? "All components"}
          </span>
        </header>
        <main className="px-3 py-6 sm:px-6 sm:py-8">
          {active ? <ComponentView entry={active} /> : <Overview />}
        </main>
      </SidebarInset>
      {/* The toast page mounts its own, so two never show each toast twice. */}
      {active?.id !== "toast" && <Toaster />}
    </SidebarProvider>
  )
}
