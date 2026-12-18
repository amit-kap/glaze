import * as React from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@amit-kap/glaze/components/sidebar"
import { CELL_SECTIONS } from "../cells"

const first = CELL_SECTIONS[0].title

/** The section under the top bar, or the last one at the end of the page. */
function sectionInView() {
  const root = document.documentElement
  const sections = [...document.querySelectorAll<HTMLElement>("[data-section]")]
  const atEnd = root.scrollTop + root.clientHeight >= root.scrollHeight - 1
  const line = parseFloat(getComputedStyle(root).scrollPaddingTop) + 1
  const current =
    root.scrollTop > 0 && atEnd
      ? sections.at(-1)
      : sections.findLast((node) => node.getBoundingClientRect().top <= line)
  return current?.dataset.section ?? first
}

/** The grid's sections; choosing one scrolls the grid to it. */
export function SidePanel({
  activeId,
  onSelect,
}: {
  /** The open component's page, or none on the grid. */
  activeId: string | null
  onSelect: (title: string) => void
}) {
  const { setOpenMobile } = useSidebar()
  const [current, setCurrent] = React.useState(first)
  // The last sections cannot reach the top, so a chosen one stays marked
  // until the next scroll by hand.
  const chosen = React.useRef(false)

  React.useEffect(() => {
    if (activeId) return
    const follow = () => {
      if (!chosen.current) setCurrent(sectionInView())
    }
    const release = () => {
      chosen.current = false
    }
    const byHand = ["wheel", "touchmove", "keydown", "pointerdown"]
    follow()
    window.addEventListener("scroll", follow, { passive: true })
    for (const type of byHand)
      window.addEventListener(type, release, { passive: true })
    return () => {
      window.removeEventListener("scroll", follow)
      for (const type of byHand) window.removeEventListener(type, release)
    }
  }, [activeId])

  // On a component's page, the section it belongs to.
  const marked = activeId
    ? CELL_SECTIONS.find(({ cells }) => cells.some(({ id }) => id === activeId))
        ?.title
    : current

  return (
    <Sidebar className="top-20 h-[calc(100svh-(--spacing(20)))]">
      <SidebarContent role="navigation" aria-label="Sections">
        <SidebarGroup className="pt-6">
          <SidebarGroupContent>
            <SidebarMenu>
              {CELL_SECTIONS.map(({ title }) => (
                <SidebarMenuItem key={title}>
                  <SidebarMenuButton
                    isActive={title === marked}
                    aria-current={title === marked ? "true" : undefined}
                    onClick={() => {
                      chosen.current = true
                      setCurrent(title)
                      setOpenMobile(false)
                      onSelect(title)
                    }}
                  >
                    {title}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
