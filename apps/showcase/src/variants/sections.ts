// The showcase's side-panel sections, in order. Kept free of imports so the
// home page can list components the same way without loading any stories.

export const SECTIONS: { title: string; ids: string[] }[] = [
  {
    title: "Actions",
    ids: [
      "button",
      "button-group",
      "toggle",
      "toggle-group",
      "reveal-button",
      "segmented-control",
      "icon-switch",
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
      "native-select",
      "select",
      "combobox",
      "checkbox",
      "radio-group",
      "switch",
      "slider",
      "inset-slider",
      "calendar",
      "field",
      "label",
    ],
  },
  {
    title: "Color & type",
    ids: [
      "color-field",
      "color-picker",
      "color-selector",
      "color-swatch",
      "contrast-badge",
      "gradient-editor",
      "font-picker",
      "alignment-grid",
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
      "hover-card",
      "popover",
      "sheet",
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
      "property-row",
      "code-block",
      "accordion",
      "collapsible",
      "carousel",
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
    ids: [
      "aspect-ratio",
      "panel-section",
      "resizable",
      "scroll-area",
      "separator",
    ],
  },
]

// Utility wrappers with nothing to look at. Their pages still open by URL, so
// the render tests cover them, but the side panel leaves them out.
export const HIDDEN = ["direction", "portal-container", "theme-boundary"]
