import { StarIcon } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@amit-kap/glaze/components/sidebar"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const NAMES = [
  "Home",
  "Inbox",
  "Calendar",
  "Search",
  "Projects",
  "Reports",
  "Team",
  "Settings",
]

const collapses = ({ collapsible }: Record<string, unknown>) =>
  collapsible !== "none"

const controls = {
  side: {
    type: "enum",
    label: "Side",
    options: ["left", "right"],
    default: "left",
  },
  variant: {
    type: "enum",
    label: "Variant",
    options: ["sidebar", "floating", "inset"],
    default: "sidebar",
    when: collapses,
  },
  collapsible: {
    type: "enum",
    label: "Collapses to",
    options: ["offcanvas", "icon", "none"],
    names: { offcanvas: "Off screen", icon: "Icons", none: "Never" },
    default: "offcanvas",
  },
  count: { type: "number", label: "Items", default: 4, min: 2, max: 8 },
  icon: { type: "boolean", label: "Icon", default: true },
  groupLabel: { type: "boolean", label: "Group label", default: true },
  badge: { type: "boolean", label: "Badge", default: false },
  rail: { type: "boolean", label: "Rail", default: false, when: collapses },
  open: { type: "boolean", label: "Open", default: true, when: collapses },
} as const

// What the controls left out of the panel do not apply either.
function parts(values: Values<typeof controls>) {
  const moves = values.collapsible !== "none"
  const variant = moves ? values.variant : "sidebar"
  return {
    moves,
    variant,
    rail: moves && values.rail,
    open: !moves || values.open,
    // An inset sidebar has to come before the page it sits beside, so on the
    // right the row is turned round.
    reversed: values.side === "right" && variant === "inset",
    last: values.side === "right" && variant !== "inset",
  }
}

const REVERSED_INSET =
  "md:peer-data-[variant=inset]:ms-2 md:peer-data-[variant=inset]:me-0"

export default definePlayground({
  controls,
  render(values) {
    const { side, collapsible, count, icon, groupLabel, badge } = values
    const { moves, variant, rail, open, reversed, last } = parts(values)
    const bar = (
      <Sidebar side={side} variant={variant} collapsible={collapsible}>
        <SidebarContent>
          <SidebarGroup>
            {groupLabel && <SidebarGroupLabel>Workspace</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {NAMES.slice(0, count).map((name, index) => (
                  <SidebarMenuItem key={name}>
                    <SidebarMenuButton
                      isActive={index === 0}
                      tooltip={collapsible === "icon" ? name : undefined}
                    >
                      {icon && <StarIcon />}
                      <span>{name}</span>
                    </SidebarMenuButton>
                    {badge && <SidebarMenuBadge>{index + 1}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        {rail && <SidebarRail />}
      </Sidebar>
    )
    return (
      // The frame holds the whole sidebar: it takes this height, not the
      // window's, and leaves the page's side panel, cookie and shortcut alone.
      <div className="h-104 w-full overflow-hidden rounded-control border">
        <SidebarProvider
          key={String(open)}
          contained
          containedBreakpoint={480}
          cookieName={false}
          shortcut={false}
          defaultOpen={open}
          className={reversed ? "flex-row-reverse" : undefined}
        >
          {!last && bar}
          <SidebarInset className={reversed ? REVERSED_INSET : undefined}>
            {moves && <SidebarTrigger className="m-2" />}
          </SidebarInset>
          {last && bar}
        </SidebarProvider>
      </div>
    )
  },
  code(values) {
    const { side, collapsible, count, icon, groupLabel, badge } = values
    const { moves, variant, rail, open, reversed, last } = parts(values)
    const items = NAMES.slice(0, count).map((name, index) =>
      jsxElement(
        "SidebarMenuItem",
        [],
        [
          jsxElement(
            "SidebarMenuButton",
            [
              ...(index === 0 ? ["isActive"] : []),
              ...(collapsible === "icon" ? [jsxProp("tooltip", name)] : []),
            ],
            [...(icon ? ["<StarIcon />"] : []), `<span>${name}</span>`]
          ),
          ...(badge
            ? [jsxElement("SidebarMenuBadge", [], [String(index + 1)])]
            : []),
        ]
      )
    )
    const bar = jsxElement(
      "Sidebar",
      [
        ...(side === "left" ? [] : [jsxProp("side", side)]),
        ...(variant === "sidebar" ? [] : [jsxProp("variant", variant)]),
        ...(collapsible === "offcanvas"
          ? []
          : [jsxProp("collapsible", collapsible)]),
      ],
      [
        jsxElement(
          "SidebarContent",
          [],
          [
            jsxElement(
              "SidebarGroup",
              [],
              [
                ...(groupLabel
                  ? [jsxElement("SidebarGroupLabel", [], ["Workspace"])]
                  : []),
                jsxElement(
                  "SidebarGroupContent",
                  [],
                  [jsxElement("SidebarMenu", [], items)]
                ),
              ]
            ),
          ]
        ),
        ...(rail ? ["<SidebarRail />"] : []),
      ]
    )
    const inset = jsxElement(
      "SidebarInset",
      reversed ? [jsxProp("className", REVERSED_INSET)] : [],
      moves ? ['<SidebarTrigger className="m-2" />'] : []
    )
    return jsxElement(
      "SidebarProvider",
      [
        ...(open ? [] : ["defaultOpen={false}"]),
        ...(reversed ? [jsxProp("className", "flex-row-reverse")] : []),
      ],
      last ? [inset, bar] : [bar, inset]
    )
  },
})
