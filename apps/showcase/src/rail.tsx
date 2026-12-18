import { createRoot } from "react-dom/client"
import { BellIcon, HomeIcon, InboxIcon, MoreHorizontalIcon } from "lucide-react"

import "./app.css"
import { Avatar, AvatarFallback } from "@amit-kap/glaze/components/avatar"
import { Density } from "@amit-kap/glaze/components/density"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@amit-kap/glaze/components/sidebar"
import { ThemeProvider } from "@amit-kap/glaze/theme"
import { TooltipProvider } from "@amit-kap/glaze/components/tooltip"

// A test surface for e2e/sidebar-rail.spec.ts, served by the dev server only
// (it is not part of the build). One Sidebar that collapses to icons, with a
// row of every size and every kind of leading element, set by the query:
// ?variant=sidebar|floating|inset &side=left|right &density=compact
// &dir=rtl. Each row's leading element carries data-lead.
const query = new URLSearchParams(location.search)
const variant = (query.get("variant") ?? "sidebar") as
  "sidebar" | "floating" | "inset"
const side = (query.get("side") ?? "left") as "left" | "right"
const density = (query.get("density") ?? "comfortable") as
  "comfortable" | "compact"
document.documentElement.dir = query.get("dir") ?? "ltr"

function Rail() {
  return (
    <SidebarProvider contained className="h-svh">
      <Sidebar collapsible="icon" variant={variant} side={side}>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton data-row="default">
                  <HomeIcon data-lead />
                  <span>Default</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton size="sm" data-row="sm">
                  <HomeIcon data-lead />
                  <span>Small</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" data-row="lg">
                  <HomeIcon data-lead />
                  <span>Large</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" data-row="lg-avatar">
                  <Avatar data-lead className="size-8">
                    <AvatarFallback>AK</AvatarFallback>
                  </Avatar>
                  <span>Avatar</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" data-row="lg-mark">
                  <div
                    data-lead
                    className="flex size-8 items-center justify-center rounded-item bg-primary text-primary-foreground"
                  >
                    <HomeIcon />
                  </div>
                  <span>Mark</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton data-row="badge">
                  <InboxIcon data-lead />
                  <span>Badge</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>12</SidebarMenuBadge>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" data-row="lg-action">
                  <BellIcon data-lead />
                  <span>Action</span>
                </SidebarMenuButton>
                <SidebarMenuAction aria-label="More">
                  <MoreHorizontalIcon />
                </SidebarMenuAction>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton variant="outline" data-row="outline">
                  <HomeIcon data-lead />
                  <span>Outline</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton data-row="active" isActive>
                  <HomeIcon data-lead />
                  <span>Active</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset />
    </SidebarProvider>
  )
}

createRoot(document.getElementById("root")!).render(
  <ThemeProvider
    defaultTheme="nova"
    defaultMode="light"
    storageKey="glaze-rail"
  >
    <TooltipProvider>
      <Density value={density}>
        <Rail />
      </Density>
    </TooltipProvider>
  </ThemeProvider>
)
