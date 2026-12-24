import * as React from "react"
import { ArrowUpRightIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { Spinner } from "@amit-kap/glaze/components/spinner"
import { cn } from "@amit-kap/glaze/lib/utils"
import { loadComponent } from "@showcase/variants/registry"
import { HIDDEN } from "@showcase/variants/sections"
import { StoryPreview } from "@showcase/variants/story-example"
import { links } from "./links"
import { previews } from "./v2-previews"

/*
 * v2's components section: picked components in columns by section. Hovering one opens
 * a small live preview above it; moving to another keeps it open, glides it
 * there and slides the new component in. "Browse all" leads to
 * the showcase.
 */

type Picked = { id: string; name: string; story?: string }

// The most styled components, in columns by the showcase's own sections,
// three each.
// `story` picks one of the component's stories; the first one otherwise.
const groups: { title: string; items: Picked[] }[] = [
  {
    title: "Actions",
    items: [
      { id: "segmented-control", name: "Segmented Control" },
      { id: "reveal-button", name: "Reveal Button" },
      { id: "button-group", name: "Button Group" },
    ],
  },
  {
    title: "Inputs",
    items: [
      { id: "switch", name: "Switch" },
      { id: "slider", name: "Slider" },
      { id: "number-field", name: "Number Field" },
    ],
  },
  {
    title: "Editor panels",
    items: [
      { id: "color-picker", name: "Color Picker" },
      { id: "gradient-editor", name: "Gradient Editor" },
      { id: "alignment-grid", name: "Alignment Grid" },
    ],
  },
  {
    title: "Feedback",
    items: [
      { id: "progress", name: "Progress" },
      { id: "alert", name: "Alert" },
      { id: "badge", name: "Badge" },
    ],
  },
  {
    title: "Data display",
    items: [
      { id: "chart", name: "Chart", story: "Donut" },
      { id: "marker", name: "Marker" },
      { id: "avatar", name: "Avatar" },
    ],
  },
  {
    title: "Conversation",
    items: [
      { id: "bubble", name: "Bubble" },
      { id: "attachment", name: "Attachment" },
      { id: "message", name: "Message" },
    ],
  },
]

/** Every picked component in reading order; the preview counts in it. */
export const picked = groups.flatMap((group) => group.items)

/** Where each column's first item sits in `picked`. */
const starts = groups.map((_, index) =>
  groups.slice(0, index).reduce((sum, group) => sum + group.items.length, 0)
)

/** Room kept clear around a scaled story, in px: the window's padding. */
const FIT_INSET = 32

export const total = __COMPONENTS__.filter((id) => !HIDDEN.includes(id)).length

/** The component's first story, live. Its stories load on first hover. */
function Story({ id, story }: { id: string; story?: string }) {
  const loaded = React.use(loadComponent(id))
  const stories = loaded.groups.flatMap((group) => group.stories)
  const entry = stories.find(({ key }) => key === story) ?? stories[0]
  return <StoryPreview entry={entry} meta={loaded.meta} />
}

/** Loads every picked component's stories, so a preview rarely waits. */
export const prefetch = () =>
  picked.forEach(({ id }) => {
    if (!previews[id]) loadComponent(id).catch(() => {})
  })

type Shown = { index: number; from: "start" | "end" | null }

/** Which picked component the window shows, and the one sliding out of it. */
export function usePreview() {
  const closing = React.useRef(0)
  const [shown, setShown] = React.useState<Shown | null>(null)
  const [leaving, setLeaving] = React.useState<Shown | null>(null)

  function show(index: number) {
    window.clearTimeout(closing.current)
    if (shown?.index === index) return
    if (shown) setLeaving(shown)
    setShown({
      index,
      from: shown ? (index > shown.index ? "end" : "start") : null,
    })
  }

  function hide() {
    window.clearTimeout(closing.current)
    closing.current = window.setTimeout(() => {
      setShown(null)
      setLeaving(null)
    }, 150)
  }

  return { shown, leaving, show, hide, onLeft: () => setLeaving(null) }
}

/**
 * The window with the live component. It moves to the next one rather than
 * reopening. A look, not a target: the pointer passes through it.
 */
export function PreviewWindow({
  preview: { shown, leaving, onLeft },
  named = false,
  className,
  ...props
}: {
  preview: ReturnType<typeof usePreview>
  /** Says which component it is, where nothing else does. */
  named?: boolean
} & React.ComponentProps<"div">) {
  if (!shown) return null
  return (
    <div
      data-testid="component-preview"
      className={cn(
        "pointer-events-none absolute z-overlay w-72 animate-in overflow-hidden rounded-floating border bg-popover text-popover-foreground shadow-floating transition-[left,top] duration-(--duration-moderate) ease-standard fade-in-0 zoom-in-95",
        className
      )}
      {...props}
    >
      {/* A transform keeps fixed-position stories inside the box;
          anything bigger is cropped. */}
      <div className="relative h-44 transform-gpu overflow-hidden">
        {leaving && (
          <Layer
            key={`out-${leaving.index}`}
            {...picked[leaving.index]}
            className={cn(
              "animate-out fade-out-0 fill-mode-forwards",
              shown.from === "end"
                ? "slide-out-to-left-8"
                : "slide-out-to-right-8"
            )}
            onAnimationEnd={onLeft}
          />
        )}
        <Layer
          key={`in-${shown.index}`}
          {...picked[shown.index]}
          className={cn(
            shown.from && "animate-in fade-in-0",
            shown.from === "end" && "slide-in-from-right-8",
            shown.from === "start" && "slide-in-from-left-8"
          )}
        />
      </div>
      {named && (
        <p className="border-t px-4 py-2.5 text-center text-title font-medium">
          {picked[shown.index].name}
        </p>
      )}
    </div>
  )
}

/** The picked names in columns, each with its live preview on hover. */
export function ComponentNames() {
  const area = React.useRef<HTMLDivElement>(null)
  const items = React.useRef<(HTMLAnchorElement | null)[]>([])
  const preview = usePreview()
  const { shown, hide } = preview
  const [at, setAt] = React.useState({ x: 0, y: 0 })

  function show(index: number) {
    const item = items.current[index]
    const box = area.current
    if (item && box) {
      const a = item.getBoundingClientRect()
      const b = box.getBoundingClientRect()
      setAt({ x: a.left + a.width / 2 - b.left, y: a.top - b.top })
    }
    preview.show(index)
  }

  return (
    <div
      ref={area}
      className="relative border-y py-6"
      onPointerEnter={prefetch}
      onPointerLeave={hide}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) hide()
      }}
    >
      <div className="-mx-2 grid grid-cols-2 gap-x-2 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
        {groups.map((group, column) => (
          <div key={group.title} className="flex flex-col gap-2">
            <h3 className="px-2 font-mono text-caption text-muted-foreground">
              {group.title}
            </h3>
            <ul className="flex flex-col">
              {group.items.map(({ id, name }, row) => {
                const index = starts[column] + row
                return (
                  <li key={id}>
                    <a
                      ref={(node) => {
                        items.current[index] = node
                      }}
                      href={`${links.showcase}#/${id}`}
                      data-umami-event="glaze-component"
                      onPointerEnter={() => show(index)}
                      onFocus={() => show(index)}
                      className={cn(
                        "block w-fit rounded-item px-2 py-1 text-title whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                        shown?.index === index && "text-foreground"
                      )}
                    >
                      {name}
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Centred above the hovered name and kept inside the rows. */}
      <PreviewWindow
        preview={preview}
        style={{
          left: `clamp(9rem, ${at.x}px, calc(100% - 9rem))`,
          top: at.y,
        }}
        className="-mt-3 -translate-x-1/2 -translate-y-full"
      />
    </div>
  )
}

export function BrowseAll({ className }: { className?: string }) {
  return (
    <Button
      size="lg"
      variant="outline"
      className={cn("self-start", className)}
      nativeButton={false}
      render={
        <a href={links.showcase} data-umami-event="glaze-components-browse" />
      }
    >
      Browse all {total}
      <ArrowUpRightIcon />
    </Button>
  )
}

export function ComponentsTitle({ className }: { className?: string }) {
  return (
    <div className={cn("flex max-w-3xl flex-col gap-4", className)}>
      <h2 className="text-hero font-medium text-balance">
        {total} components, all of them themed.
      </h2>
      {/* One sentence a line, so a wrap never lands mid-thought. */}
      <p className="text-hero-body text-balance text-muted-foreground">
        <span className="block">
          Buttons and inputs, charts and calendars, chat bubbles and command
          menus.
        </span>
        <span className="block">Each one has a page with every variant.</span>
      </p>
    </div>
  )
}

export function ComponentsSection() {
  return (
    <section
      aria-label="Components"
      className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-5 py-24 sm:px-8"
    >
      <ComponentsTitle />

      <ComponentNames />

      <BrowseAll />
    </section>
  )
}

function Layer({
  id,
  story,
  className,
  onAnimationEnd,
}: {
  id: string
  story?: string
  className?: string
  onAnimationEnd?: () => void
}) {
  const content = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(1)

  // Scales the story down until it fits the window, never up. Measured with
  // offset sizes, which a transform (this one, or the popover's zoom-in)
  // doesn't change, and again whenever the story resizes: after it loads,
  // after a chart measures, after fonts arrive.
  React.useLayoutEffect(() => {
    const element = content.current
    const frame = element?.parentElement
    if (!element || !frame) return
    const fit = () =>
      setScale(
        Math.min(
          1,
          (frame.clientWidth - FIT_INSET) / element.offsetWidth,
          (frame.clientHeight - FIT_INSET) / element.offsetHeight
        )
      )
    const observer = new ResizeObserver(fit)
    observer.observe(element)
    fit()
    return () => observer.disconnect()
  }, [])

  return (
    <div
      // Its own slide only, not an animation inside the story.
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onAnimationEnd?.()
      }}
      className={cn(
        "absolute inset-0 duration-(--duration-moderate) ease-standard",
        className
      )}
    >
      {/* As wide as the story wants, and at least the window's inner width,
          so stories that fill their parent (a slider) still get room. */}
      <div
        ref={content}
        className="absolute top-1/2 left-1/2 grid w-max min-w-60 justify-items-center"
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        {previews[id] ? (
          React.createElement(previews[id])
        ) : (
          <React.Suspense fallback={<Spinner />}>
            <Story id={id} story={story} />
          </React.Suspense>
        )}
      </div>
    </div>
  )
}
