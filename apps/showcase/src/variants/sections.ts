// Every component, by section, in the order of the grid, the arrows and
// search; the side panel sorts them from A to Z. Kept free of imports, so the home page and the tests can
// read it without loading any component.

const sections = [
  {
    title: "Actions",
    ids: [
      "button",
      "button-group",
      "toggle",
      "toggle-group",
      "reveal-button",
      "segmented-control",
    ],
  },
  {
    title: "Inputs",
    ids: [
      "input",
      "textarea",
      "input-group",
      "input-otp",
      "number-field",
      "calendar",
      "select",
      "combobox",
      "checkbox",
      "radio-group",
      "switch",
      "slider",
      "shortcut-recorder",
      "field",
      "label",
    ],
  },
  {
    title: "Navigation",
    ids: [
      "sidebar",
      "breadcrumb",
      "tabs",
      "menubar",
      "command",
      "navigation-menu",
      "pagination",
    ],
  },
  {
    title: "Overlays",
    ids: [
      "alert-dialog",
      "context-menu",
      "dialog",
      "drawer",
      "dropdown-menu",
      "popover",
      "tooltip",
    ],
  },
  {
    title: "Feedback",
    ids: [
      "alert",
      "toast",
      "progress",
      "skeleton",
      "spinner",
      "status-dot",
      "badge",
      "empty",
    ],
  },
  {
    title: "Data display",
    ids: [
      "chart",
      "data-table",
      "table",
      "card",
      "avatar",
      "kbd",
      "list-row",
      "marker",
      "item",
      "code-block",
      "carousel",
      "accordion",
      "collapsible",
    ],
  },
  {
    title: "Conversation",
    ids: [
      "questionnaire",
      "message-scroller",
      "message",
      "attachment",
      "bubble",
    ],
  },
  {
    title: "Layout",
    ids: ["resizable", "scroll-area", "separator"],
  },
  {
    // What an app with a side panel of properties needs, like Studio or Duet.
    title: "Editor panels",
    ids: [
      "color-picker",
      "color-field",
      "color-swatch",
      "gradient-editor",
      "font-picker",
      "contrast-badge",
      "alignment-grid",
      "panel-section",
      "property-row",
    ],
  },
] as const

/** A component of the grid: a name that does not exist is a type error. */
export type ComponentId = (typeof sections)[number]["ids"][number]

export const SECTIONS: readonly {
  title: string
  ids: readonly ComponentId[]
}[] = sections

/** Utility wrappers with nothing to look at. */
export const HIDDEN = ["direction", "portal-container", "theme-boundary"]

// Their pages open by direct link only: nothing lists them.
const LINK_ONLY = ["density", "surface-levels", "typeset", ...HIDDEN]

export type Component = { id: string; name: string }
export type GridComponent = { id: ComponentId; name: string; section: string }

// "input-otp" -> "Input OTP"
const nameOf = (id: string) =>
  id
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .replace("Otp", "OTP")

/** The components of the grid, in its order. */
export const GRID: readonly GridComponent[] = SECTIONS.flatMap(
  ({ title, ids }) =>
    ids.map((id) => ({ id, name: nameOf(id), section: title }))
)

const pages = new Map<string, Component>([
  ...LINK_ONLY.map((id) => [id, { id, name: nameOf(id) }] as const),
  ...GRID.map((component) => [component.id, component] as const),
])

/** The component whose page has this id, if there is one. */
export const findPage = (id: string) => pages.get(id) ?? null
