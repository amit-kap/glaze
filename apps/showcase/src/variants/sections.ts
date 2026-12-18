// The showcase's sections, in order. Kept free of imports so the home page can
// use them without loading any stories.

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
      "select",
      "combobox",
      "checkbox",
      "radio-group",
      "switch",
      "slider",
      "calendar",
      "field",
      "label",
    ],
  },
  {
    title: "Navigation",
    ids: [
      "breadcrumb",
      "menubar",
      "navigation-menu",
      "pagination",
      "tabs",
      "sidebar",
      "command",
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
      "avatar",
      "card",
      "chart",
      "data-table",
      "table",
      "item",
      "list-row",
      "kbd",
      "marker",
      "code-block",
      "accordion",
      "collapsible",
      "carousel",
      "typeset",
    ],
  },
  {
    title: "Conversation",
    ids: [
      "attachment",
      "bubble",
      "message",
      "message-scroller",
      "questionnaire",
    ],
  },
  {
    title: "Layout",
    ids: ["density", "resizable", "scroll-area", "separator", "surface-levels"],
  },
  {
    // What an app with a side panel of properties needs, like Studio or Duet.
    title: "Editor panels",
    ids: [
      "color-field",
      "color-picker",
      "color-swatch",
      "contrast-badge",
      "gradient-editor",
      "font-picker",
      "alignment-grid",
      "panel-section",
      "property-row",
    ],
  },
] as const

/** A component in one of the sections: a name that does not exist is an error. */
export type ComponentId = (typeof sections)[number]["ids"][number]

export const SECTIONS: readonly { title: string; ids: readonly string[] }[] =
  sections

// Utility wrappers with nothing to look at. Their pages still open by URL, so
// the render tests cover them, but nothing lists them.
export const HIDDEN = ["direction", "portal-container", "theme-boundary"]
