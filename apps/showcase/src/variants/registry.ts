// The component list and the story loader. Each Storybook story file is one
// component; nothing is loaded until its page is opened.

export type StoryObject = {
  name?: string
  args?: Record<string, unknown>
  parameters?: Record<string, unknown>
  decorators?: Decorator[]
  render?: (args: Record<string, unknown>, context: unknown) => React.ReactNode
  tags?: string[]
}

export type Decorator = (
  Story: React.ComponentType,
  context: unknown
) => React.ReactNode

export type Meta = StoryObject & {
  title?: string
  component?: React.ElementType
  excludeStories?: RegExp | string[]
  includeStories?: RegExp | string[]
}

type StoryModule = { default: Meta } & Record<string, unknown>

const modules = import.meta.glob<StoryModule>(
  "../../../storybook/src/stories/*.stories.tsx"
)
const sources = import.meta.glob<string>(
  "../../../storybook/src/stories/*.stories.tsx",
  { query: "?raw", import: "default" }
)

export type ComponentEntry = { id: string; name: string }

const NAMES: Record<string, string> = { "input-otp": "Input OTP" }

const toId = (path: string) =>
  path.slice(path.lastIndexOf("/") + 1).replace(/\.stories\.tsx$/, "")

const titleCase = (id: string) =>
  NAMES[id] ??
  id.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())

export const components: ComponentEntry[] = Object.keys(modules)
  .map((path) => ({ id: toId(path), name: titleCase(toId(path)) }))
  .sort((a, b) => a.name.localeCompare(b.name))

// The side panel's sections, in order. A component not listed here lands in
// "Other", so a new story is never hidden from the panel.
const SECTIONS: { title: string; ids: string[] }[] = [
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

export const componentSections: { title: string; items: ComponentEntry[] }[] =
  (() => {
    const placed = new Set<string>(HIDDEN)
    const groups = SECTIONS.map(({ title, ids }) => {
      const items = components.filter((c) => ids.includes(c.id))
      items.forEach((c) => placed.add(c.id))
      return { title, items }
    })
    groups.push({
      title: "Other",
      items: components.filter((c) => !placed.has(c.id)),
    })
    return groups.filter((g) => g.items.length > 0)
  })()

export type VariantStory = {
  key: string
  name: string
  story: StoryObject | ((args: Record<string, unknown>) => React.ReactNode)
}

export type LoadedComponent = {
  meta: Meta
  description?: string
  stories: VariantStory[]
}

// "WithIcon" -> "With Icon"
export const humanise = (key: string) =>
  key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")

const matches = (rule: Meta["excludeStories"], key: string) =>
  rule instanceof RegExp ? rule.test(key) : (rule?.includes(key) ?? false)

const cache = new Map<string, Promise<LoadedComponent>>()

export function loadComponent(id: string): Promise<LoadedComponent> {
  let pending = cache.get(id)
  if (!pending) {
    const path = Object.keys(modules).find((p) => toId(p) === id)
    if (!path) return Promise.reject(new Error(`No stories for ${id}`))
    pending = Promise.all([modules[path](), sources[path]()]).then(
      ([module, source]) => {
        const meta = module.default
        // Module namespaces list exports alphabetically; the file order is the
        // authored one, so read it from the source.
        const order = [...source.matchAll(/^export (?:const|function) (\w+)/gm)]
          .map((m) => m[1])
          .filter((key) => key in module)
        const keys = [
          ...order,
          ...Object.keys(module).filter((key) => !order.includes(key)),
        ].filter(
          (key) =>
            key !== "default" &&
            !key.startsWith("__") &&
            (!meta.includeStories || matches(meta.includeStories, key)) &&
            !matches(meta.excludeStories, key)
        )
        const stories = keys.flatMap((key): VariantStory[] => {
          const story = module[key] as VariantStory["story"] | undefined
          if (typeof story !== "function" && typeof story !== "object")
            return []
          if (!story) return []
          const named = typeof story === "object" ? story.name : undefined
          return [{ key, name: named ?? humanise(key), story }]
        })
        const docs = (meta.parameters?.docs ?? {}) as {
          description?: { component?: string }
        }
        return { meta, description: docs.description?.component, stories }
      }
    )
    cache.set(id, pending)
  }
  return pending
}
