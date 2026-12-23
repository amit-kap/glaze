// Loads a component's Storybook stories when its page is opened.

import storyGroups from "../../../storybook/src/story-groups.json"
import storyLabels from "../../../storybook/src/story-labels.json"
import { tracked } from "../tracked"
import { findPage } from "./sections"

type Args = Record<string, unknown>

type Parameters = {
  layout?: string
  docs?: { description?: { component?: string } }
}

export type StoryObject = {
  args?: Args
  parameters?: Parameters
  decorators?: ((
    Story: React.ComponentType,
    context: { args: Args; parameters: Parameters }
  ) => React.ReactNode)[]
  render?: (args: Args) => React.ReactNode
}

export type Meta = StoryObject & { component?: React.ElementType }

type StoryModule = { default: Meta } & Record<string, StoryObject>

const FOLDER = "../../../storybook/src/stories"
const modules = import.meta.glob<StoryModule>(
  "../../../storybook/src/stories/*.stories.tsx"
)

export type Example = {
  key: string
  name: string
  /** The prop, class or part that makes the example what it is. */
  code?: string
  story: StoryObject
}

export type LoadedComponent = {
  meta: Meta
  /** How to import the component; not every page is about one. */
  importLine?: string
  /** The page's sections, without the empty ones. */
  groups: { title: string; columns: 1 | 2; stories: Example[] }[]
}

// A story under "Storybook" in the file is not shown here: the page has the
// same example already.
const GROUPS = ["Variants", "Sizes", "States", "Compositions"] as const

// Every section has two equal columns, except those with an example that needs
// the whole width. Those have one, for all their examples.
const ONE_COLUMN: Record<string, readonly (typeof GROUPS)[number][]> = {
  button: ["Compositions"],
  calendar: ["Variants"],
  chart: GROUPS,
  combobox: ["Compositions"],
  "data-table": GROUPS,
  density: GROUPS,
  empty: GROUPS,
  field: ["Variants"],
  "message-scroller": GROUPS,
  "navigation-menu": GROUPS,
  pagination: GROUPS,
  sidebar: GROUPS,
  "surface-levels": GROUPS,
  table: GROUPS,
  "theme-boundary": GROUPS,
  typeset: GROUPS,
}

// What to import where the component's name does not say it.
const IMPORTS: Record<string, string | undefined> = {
  chart: "ChartContainer",
  direction: "DirectionProvider",
  "font-picker": "FontFamilyPicker, FontWeightPicker",
  resizable: "ResizablePanelGroup, ResizablePanel, ResizableHandle",
  "surface-levels": undefined,
  toast: "Toaster, toast",
  typeset: undefined,
}

function importLineOf(id: string) {
  const name =
    id in IMPORTS ? IMPORTS[id] : findPage(id)?.name.replaceAll(" ", "")
  return name && `import { ${name} } from "@amit-kap/glaze/components/${id}"`
}

async function load(id: string): Promise<LoadedComponent> {
  const module = await modules[`${FOLDER}/${id}.stories.tsx`]()
  // `npm run lint` checks that both files name every story.
  const keys: Partial<Record<string, string[]>> =
    storyGroups[id as keyof typeof storyGroups]
  const labels: Record<string, { label: string; code?: string }> =
    storyLabels[id as keyof typeof storyLabels]
  return {
    meta: module.default,
    importLine: importLineOf(id),
    groups: GROUPS.flatMap((title) => {
      const stories = keys[title]?.map((key) => ({
        key,
        name: labels[key].label,
        code: labels[key].code,
        story: module[key],
      }))
      const columns = ONE_COLUMN[id]?.includes(title) ? 1 : 2
      return stories ? [{ title, columns, stories }] : []
    }),
  }
}

const cache = new Map<string, Promise<LoadedComponent>>()

export function loadComponent(id: string) {
  let pending = cache.get(id)
  if (!pending) {
    pending = tracked(load(id))
    cache.set(id, pending)
  }
  return pending
}
