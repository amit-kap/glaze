import * as React from "react"
import { ChevronDownIcon } from "lucide-react"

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
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@amit-kap/glaze/components/sidebar"
import { cn } from "@amit-kap/glaze/lib/utils"
import { GRID, SECTIONS } from "../variants/sections"
import { FOUNDATIONS } from "./foundations"

// The selected row takes the tint of the grid's section headers.
const SELECTED =
  "data-active:bg-glaze-ink/5 data-active:text-foreground data-active:hover:bg-glaze-ink/5 data-active:hover:text-foreground data-active:active:bg-glaze-ink/5 data-active:active:text-foreground dark:data-active:bg-glaze-ink/25 dark:data-active:hover:bg-glaze-ink/25 dark:data-active:active:bg-glaze-ink/25"

// Two groups above the components: where to start (the introduction and the
// grid), then the theme's foundations and the guardrails. Each is from A to Z,
// like the tree below. No id is the grid.
const page = (id: string) => FOUNDATIONS.find((entry) => entry.id === id)!
const TOP = [
  [page("introduction"), { id: null, name: "Showcase" }],
  [page("colors"), page("guardrails"), page("typography")],
]

// The panel goes from A to Z, to look a name up; the grid keeps its own order,
// which fits its cells together.
const TREE = SECTIONS.map(({ title }) => ({
  title,
  components: GRID.filter(({ section }) => section === title).sort((a, b) =>
    a.name.localeCompare(b.name, "en")
  ),
})).sort((a, b) => a.title.localeCompare(b.title, "en"))

// A Sidebar's side is physical, so in right-to-left the panel has to be told to
// stand on the right, where the layout leaves its room.
function subscribeDir(callback: () => void) {
  const observer = new MutationObserver(callback)
  observer.observe(document.documentElement, { attributeFilter: ["dir"] })
  return () => observer.disconnect()
}

/** The top pages, then every component under its section, each with its page. */
export function SidePanel({
  activeId,
}: {
  /** The open component's page, or none on the grid. */
  activeId: string | null
}) {
  const { setOpenMobile } = useSidebar()
  const close = () => setOpenMobile(false)
  const rtl = React.useSyncExternalStore(
    subscribeDir,
    () => document.documentElement.dir === "rtl",
    () => false
  )

  // Sections start closed. The one holding the open page opens, so the current
  // component is always in the tree.
  const activeSection = GRID.find(({ id }) => id === activeId)?.section
  const [opened, setOpened] = React.useState<ReadonlySet<string>>(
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
    <Sidebar
      side={rtl ? "right" : "left"}
      className="top-20 h-[calc(100svh-(--spacing(20)))]"
    >
      {/* Hover takes the same tint as the selected row. */}
      <SidebarContent
        role="navigation"
        aria-label="Sections"
        className="[--hover-fill:--alpha(var(--color-glaze-ink)/5%)] dark:[--hover-fill:--alpha(var(--color-glaze-ink)/25%)]"
      >
        {TOP.map((pages, index) => (
          <React.Fragment key={index}>
            {index > 0 && <SidebarSeparator />}
            <SidebarGroup className={index === 0 ? "pt-6" : undefined}>
              <SidebarGroupContent>
                <SidebarMenu>
                  {pages.map(({ id, name }) => (
                    <SidebarMenuItem key={name}>
                      <SidebarMenuButton
                        isActive={activeId === id}
                        className={cn("h-control-lg font-medium", SELECTED)}
                        onClick={close}
                        render={
                          <a
                            href={`#/${id ?? ""}`}
                            aria-current={activeId === id ? "page" : undefined}
                          />
                        }
                      >
                        {name}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </React.Fragment>
        ))}
        <SidebarSeparator />
        {TREE.map(({ title, components }, index) => (
          <Collapsible
            key={title}
            open={opened.has(title)}
            onOpenChange={(open) => toggle(title, open)}
            className="group/section"
            render={
              <SidebarGroup className={cn("py-0", index === 0 && "pt-2")} />
            }
          >
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  render={<CollapsibleTrigger />}
                  className="h-control-lg font-medium"
                >
                  <span>{title}</span>
                  <ChevronDownIcon className="ms-auto transition-transform duration-(--duration-moderate) group-data-open/section:rotate-180" />
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            <CollapsibleContent>
              <SidebarGroupContent className="pb-2">
                <SidebarMenu>
                  {components.map(({ id, name }) => (
                    <SidebarMenuItem key={id}>
                      <SidebarMenuButton
                        isActive={activeId === id}
                        className={cn("text-muted-foreground", SELECTED)}
                        onClick={close}
                        render={
                          <a
                            href={`#/${id}`}
                            aria-current={activeId === id ? "page" : undefined}
                          />
                        }
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block transition-transform duration-(--duration-moderate) ease-standard group-hover/menu-item:translate-x-1 motion-reduce:transition-none rtl:group-hover/menu-item:-translate-x-1">
                            {name}
                          </span>
                        </span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </SidebarContent>
    </Sidebar>
  )
}
