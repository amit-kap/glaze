import * as React from "react"

import { cn } from "@amit-kap/glaze/lib/utils"
import type { Decorator, LoadedComponent, VariantStory } from "./registry"

type Args = Record<string, unknown>

type Chain = {
  decorators: Decorator[]
  context: unknown
  base: () => React.ReactNode
}

const ChainContext = React.createContext<{ chain: Chain; index: number }>({
  chain: { decorators: [], context: null, base: () => null },
  index: 0,
})

// One layer of the decorator chain: a decorator receives the rest of the chain
// as its `Story`; past the last decorator comes the story itself.
function Layer() {
  const { chain, index } = React.useContext(ChainContext)
  if (index >= chain.decorators.length) return <>{chain.base()}</>
  return <>{chain.decorators[index](Next, chain.context)}</>
}

function Next() {
  const { chain, index } = React.useContext(ChainContext)
  return (
    <ChainContext value={{ chain, index: index + 1 }}>
      <Layer />
    </ChainContext>
  )
}

// Renders one story the way Storybook does, without Storybook: the meta's args
// under the story's, the story's render (or the meta's, or the component), and
// the story's decorators inside the meta's. `play` functions are not run.
function StoryBody({
  id,
  entry,
  loaded,
}: {
  id: string
  entry: VariantStory
  loaded: LoadedComponent
}) {
  const { meta } = loaded
  const story = entry.story
  const isFn = typeof story === "function"
  const [value] = React.useState(() => {
    // A story that starts open (an alert dialog, say) would cover the whole
    // page here, so every example starts closed and opens from its trigger.
    // The key is removed, not set to undefined: stories spread their args, and
    // an undefined `defaultOpen` would still reach DOM elements as a prop.
    const args: Args = { ...meta.args, ...(isFn ? {} : story.args) }
    delete args.defaultOpen
    const render = isFn ? story : (story.render ?? meta.render)
    const Component = meta.component
    const context = {
      id: `${id}--${entry.key}`,
      name: entry.name,
      title: meta.title,
      args,
      argTypes: {},
      parameters: { ...meta.parameters, ...(isFn ? {} : story.parameters) },
      globals: {},
      viewMode: "story",
      loaded: {},
      component: Component,
    }
    const chain: Chain = {
      decorators: [
        ...((!isFn && story.decorators) || []),
        ...(meta.decorators ?? []),
      ],
      context,
      base: () => {
        if (render) return render(args, context)
        if (Component) return <Component {...args} />
        throw new Error("This story has no render function or component.")
      },
    }
    return { chain, index: 0 }
  })
  return (
    <ChainContext value={value}>
      <Layer />
    </ChainContext>
  )
}

class StoryBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.error(error)
  }
  render() {
    if (this.state.failed)
      return (
        <p
          data-testid="variant-error"
          className="m-auto text-body text-muted-foreground"
        >
          Couldn&apos;t render
        </p>
      )
    return this.props.children
  }
}

// Components whose examples take the whole column, besides those that ask for
// `layout: "fullscreen"` or "padded".
const WIDE = new Set([
  "carousel",
  "chart",
  "data-table",
  "menubar",
  "message-scroller",
  "navigation-menu",
  "pagination",
  "questionnaire",
  "resizable",
  "sidebar",
  "table",
])

// Keeps fixed and absolutely placed content (the sidebar, drawers laid out in a
// frame) inside the example: a transform makes it the containing block, and
// the height replaces the window's.
const FRAME =
  "relative flex h-136 transform-gpu overflow-auto rounded-container border [&>*]:w-full [&_[data-slot=sidebar-container]]:h-full [&_[data-slot=sidebar-wrapper]]:h-full [&_[data-slot=sidebar-wrapper]]:min-h-0"

// One wider than the column scrolls by itself. The padding leaves room for
// shadows and focus rings, which scrolling would cut off.
const SCROLL = "-mx-4 -my-6 flex items-start overflow-auto px-4 py-6"

/** One story, rendered live with its own error boundary and nothing round it. */
export function StoryPreview(props: {
  id: string
  entry: VariantStory
  loaded: LoadedComponent
}) {
  return (
    <StoryBoundary>
      <StoryBody {...props} />
    </StoryBoundary>
  )
}

/** One story, live, under its name. */
export function StoryExample({
  id,
  entry,
  loaded,
}: {
  id: string
  entry: VariantStory
  loaded: LoadedComponent
}) {
  const nameId = React.useId()
  const story = entry.story
  const layout =
    (typeof story === "object" ? story.parameters?.layout : undefined) ??
    loaded.meta.parameters?.layout ??
    "centered"

  return (
    <div
      role="group"
      aria-labelledby={nameId}
      data-testid="story-example"
      data-story={entry.key}
      className={cn(
        "flex max-w-full min-w-0 flex-col gap-3",
        (layout !== "centered" || WIDE.has(id)) && "w-full"
      )}
    >
      <div id={nameId} className="text-caption text-muted-foreground">
        {entry.name}
      </div>
      <div
        className={
          layout === "fullscreen"
            ? FRAME
            : cn(
                SCROLL,
                layout === "padded" && "[&>*]:w-full",
                // Its previous button sits outside its start edge.
                id === "carousel" && "ps-12"
              )
        }
      >
        <StoryPreview id={id} entry={entry} loaded={loaded} />
      </div>
    </div>
  )
}
