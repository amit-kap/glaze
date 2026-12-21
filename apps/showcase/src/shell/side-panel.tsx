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
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@amit-kap/glaze/components/sidebar"
import { GRID, SECTIONS } from "../variants/sections"
import { FOUNDATIONS } from "./foundations"

// The foundation pages, then the grid of every component.
const TOP = [...FOUNDATIONS, { id: null, name: "Showcase" }]

/** The foundations and the grid, then every component under its section, each with its page. */
export function SidePanel({
  activeId,
}: {
  /** The open component's page, or none on the grid. */
  activeId: string | null
}) {
  const { setOpenMobile } = useSidebar()
  const close = () => setOpenMobile(false)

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
    <Sidebar className="top-20 h-[calc(100svh-(--spacing(20)))]">
      <SidebarContent role="navigation" aria-label="Sections">
        <SidebarGroup className="pt-6">
          <SidebarGroupContent>
            <SidebarMenu>
              {TOP.map(({ id, name }) => (
                <SidebarMenuItem key={name}>
                  <SidebarMenuButton
                    isActive={activeId === id}
                    className="h-control-lg font-medium"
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
        {SECTIONS.map(({ title }) => (
          <Collapsible
            key={title}
            open={opened.has(title)}
            onOpenChange={(open) => toggle(title, open)}
            className="group/section"
            render={<SidebarGroup className="py-0" />}
          >
            <SidebarGroupLabel
              render={<CollapsibleTrigger />}
              className="h-control-lg w-full cursor-pointer text-body font-medium text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              {title}
              <ChevronRightIcon className="ms-auto transition-transform duration-(--duration-moderate) group-data-open/section:rotate-90 rtl:rotate-180 rtl:group-data-open/section:rotate-90" />
            </SidebarGroupLabel>
            <CollapsibleContent>
              <SidebarGroupContent className="pb-2">
                <SidebarMenu>
                  {GRID.filter(({ section }) => section === title).map(
                    ({ id, name }) => (
                      <SidebarMenuItem key={id}>
                        <SidebarMenuButton
                          isActive={activeId === id}
                          className="text-muted-foreground"
                          onClick={close}
                          render={
                            <a
                              href={`#/${id}`}
                              aria-current={
                                activeId === id ? "page" : undefined
                              }
                            />
                          }
                        >
                          {name}
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </SidebarContent>
    </Sidebar>
  )
}
