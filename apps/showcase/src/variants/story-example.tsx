import * as React from "react"

import { cn } from "@amit-kap/glaze/lib/utils"
import { ErrorBoundary } from "./error-boundary"
import type { Example, Meta } from "./registry"

type Props = { id: string; entry: Example; meta: Meta }

// Renders one story the way Storybook does, without Storybook: the meta's args
// under the story's, the story's render (or the meta's, or the component), and
// the story's decorators inside the meta's. `play` functions are not run.
function compose(story: Example["story"], meta: Meta): React.ComponentType {
  // A story that starts open (an alert dialog, say) would cover the whole
  // page here, so every example starts closed and opens from its trigger.
  // The key is removed, not set to undefined: stories spread their args, and
  // an undefined `defaultOpen` would still reach DOM elements as a prop.
  const args = { ...meta.args, ...story.args }
  delete args.defaultOpen
  const parameters = { ...meta.parameters, ...story.parameters }
  const render = story.render ?? meta.render
  const Component = meta.component!
  return [
    ...(story.decorators ?? []),
    ...(meta.decorators ?? []),
  ].reduce<React.ComponentType>(
    (Story, decorate) => () => decorate(Story, { args, parameters }),
    () => (render ? render(args) : <Component {...args} />)
  )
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
export function StoryPreview({ entry, meta }: Omit<Props, "id">) {
  const [Story] = React.useState(() => compose(entry.story, meta))
  return (
    <ErrorBoundary message="Couldn't render" className="m-auto">
      <Story />
    </ErrorBoundary>
  )
}

/** One story, live, in a frame under a bar that says what it shows. */
export function StoryExample({ id, entry, meta }: Props) {
  const nameId = React.useId()
  const layout =
    entry.story.parameters?.layout ?? meta.parameters?.layout ?? "centered"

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
          <code dir="ltr" className="font-mono text-muted-foreground">
            {entry.code}
          </code>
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
        <StoryPreview entry={entry} meta={meta} />
      </div>
    </div>
  )
}
