import * as React from "react"
import {
  BookOpenIcon,
  BotIcon,
  CalculatorIcon,
  CalendarIcon,
  SettingsIcon,
  Settings2Icon,
  SmileIcon,
  SquareTerminalIcon,
} from "lucide-react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@amit-kap/glaze/components/breadcrumb"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@amit-kap/glaze/components/command"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarShortcut,
  MenubarTrigger,
} from "@amit-kap/glaze/components/menubar"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@amit-kap/glaze/components/navigation-menu"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@amit-kap/glaze/components/pagination"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@amit-kap/glaze/components/sidebar"
import { Tabs, TabsList, TabsTrigger } from "@amit-kap/glaze/components/tabs"

import { stay, type Cell } from "./cell"

const platform = [
  { name: "Playground", icon: SquareTerminalIcon },
  { name: "Models", icon: BotIcon },
  { name: "Documentation", icon: BookOpenIcon },
  { name: "Settings", icon: Settings2Icon },
]

function SidebarCell() {
  const [active, setActive] = React.useState("Playground")
  return (
    <SidebarProvider contained className="h-auto rounded-container border">
      <Sidebar collapsible="none" className="w-full">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
              {platform.map(({ name, icon: Icon }) => (
                <SidebarMenuItem key={name}>
                  <SidebarMenuButton
                    isActive={active === name}
                    aria-current={active === name ? "page" : undefined}
                    onClick={() => setActive(name)}
                  >
                    <Icon />
                    <span>{name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}

function BreadcrumbCell() {
  return (
    <Breadcrumb>
      <BreadcrumbList className="flex-nowrap">
        <BreadcrumbItem>
          <BreadcrumbLink href="#" onClick={stay}>
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#" onClick={stay}>
            Docs
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Button</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

function TabsCell() {
  return (
    <Tabs defaultValue="account">
      <TabsList aria-label="Settings">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

const menus = [
  {
    name: "File",
    items: [
      ["New tab", "⌘T"],
      ["New window", "⌘N"],
      ["Print…", "⌘P"],
    ],
  },
  {
    name: "Edit",
    items: [
      ["Undo", "⌘Z"],
      ["Redo", "⇧⌘Z"],
    ],
  },
  {
    name: "View",
    items: [
      ["Reload", "⌘R"],
      ["Full screen", "⌃⌘F"],
    ],
  },
]

function MenubarCell() {
  return (
    <Menubar>
      {menus.map(({ name, items }) => (
        <MenubarMenu key={name}>
          <MenubarTrigger>{name}</MenubarTrigger>
          <MenubarContent className="w-44">
            {items.map(([item, keys]) => (
              <MenubarItem key={item}>
                {item}
                <MenubarShortcut>{keys}</MenubarShortcut>
              </MenubarItem>
            ))}
          </MenubarContent>
        </MenubarMenu>
      ))}
    </Menubar>
  )
}

// On load, cmdk scrolls its first row into view, and the page with it. These
// few rows are always all in view, so they never need to scroll.
function keepPageStill(command: HTMLDivElement | null) {
  command
    ?.querySelectorAll("[cmdk-item], [cmdk-group-heading]")
    .forEach((row) => {
      row.scrollIntoView = () => {}
    })
}

function CommandCell() {
  return (
    <Command
      ref={keepPageStill}
      label="Commands"
      className="h-auto max-w-100 border"
    >
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem>
            <CalendarIcon />
            Calendar
          </CommandItem>
          <CommandItem>
            <SmileIcon />
            Search emoji
          </CommandItem>
          <CommandItem>
            <CalculatorIcon />
            Calculator
          </CommandItem>
          <CommandItem>
            <SettingsIcon />
            Settings
            <CommandShortcut>⌘S</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

const site = [
  { name: "Product", pages: ["Components", "Themes", "Studio"] },
  { name: "Docs", pages: ["Introduction", "Installation", "Typography"] },
]

function NavigationMenuCell() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        {site.map(({ name, pages }) => (
          <NavigationMenuItem key={name}>
            <NavigationMenuTrigger>{name}</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="w-40">
                {pages.map((page) => (
                  <li key={page}>
                    <NavigationMenuLink href="#" onClick={stay}>
                      {page}
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}

function PaginationCell() {
  const [page, setPage] = React.useState(2)
  const go = (next: number) => ({
    href: "#",
    onClick: (event: React.MouseEvent) => {
      stay(event)
      setPage(Math.min(3, Math.max(1, next)))
    },
  })
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious {...go(page - 1)} />
        </PaginationItem>
        {[1, 2, 3].map((number) => (
          <PaginationItem key={number}>
            <PaginationLink isActive={number === page} {...go(number)}>
              {number}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext {...go(page + 1)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export const navigationCells: Cell[] = [
  { id: "sidebar", demo: SidebarCell, rows: 2 },
  { id: "breadcrumb", demo: BreadcrumbCell },
  { id: "tabs", demo: TabsCell },
  { id: "menubar", demo: MenubarCell },
  { id: "command", demo: CommandCell, cols: 2, rows: 2 },
  { id: "navigation-menu", demo: NavigationMenuCell },
  { id: "pagination", demo: PaginationCell, cols: 2 },
]
