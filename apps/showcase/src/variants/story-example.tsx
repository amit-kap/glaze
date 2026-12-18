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

// Keeps fixed and absolutely placed content (the sidebar, drawers laid out in a
// frame) inside the example: a transform makes it the containing block, and
// the height replaces the window's.
const FRAME =
  "relative flex h-136 transform-gpu overflow-auto [&>*]:w-full [&_[data-slot=sidebar-container]]:h-full [&_[data-slot=sidebar-wrapper]]:h-full [&_[data-slot=sidebar-wrapper]]:min-h-0"

// In the middle of the frame, and never wider than it. One that cannot get
// narrower scrolls by itself.
const CENTER =
  "flex min-h-32 flex-1 items-center-safe justify-center-safe overflow-auto p-6 [:where(&>*)]:max-w-full"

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

/** One story, live, in a frame under a bar that says what it shows. */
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
      className="flex min-w-0 flex-col overflow-clip rounded-container border"
    >
      <div
        data-testid="story-label"
        className="flex min-h-10 flex-wrap items-center justify-between gap-x-4 border-b bg-muted px-4 py-2 text-caption"
      >
        <span id={nameId} className="font-medium">
          {entry.name}
        </span>
        {entry.code && (
          <code className="font-mono text-muted-foreground">{entry.code}</code>
        )}
      </div>
      <div
        data-testid="story-body"
        className={
          layout === "fullscreen"
            ? FRAME
            : cn(
                CENTER,
                layout === "padded" && "[&>*]:w-full",
                // Its arrows sit outside its edges.
                id === "carousel" && "px-16"
              )
        }
      >
        <StoryPreview id={id} entry={entry} loaded={loaded} />
      </div>
    </div>
  )
}
