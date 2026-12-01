import * as React from "react"
import { ArrowUpRightIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { Spinner } from "@amit-kap/glaze/components/spinner"
import { cn } from "@amit-kap/glaze/lib/utils"
import { loadComponent } from "@showcase/variants/registry"
import { HIDDEN } from "@showcase/variants/sections"
import { StoryPreview } from "@showcase/variants/story-card"
import { links } from "./links"

/*
 * v2's components section: two rows of picked components. Hovering one opens
 * a small live preview above it; moving to another keeps it open, glides it
 * there and slides the new component in. "Browse all" leads to
 * the showcase.
 */

// `story` picks one of the component's stories; the first one otherwise.
const picked: { id: string; name: string; story?: string }[] = [
  { id: "button", name: "Button" },
  { id: "segmented-control", name: "Segmented Control" },
  { id: "switch", name: "Switch" },
  { id: "slider", name: "Slider" },
  { id: "input-otp", name: "Input OTP" },
  { id: "checkbox", name: "Checkbox" },
  { id: "badge", name: "Badge" },
  { id: "avatar", name: "Avatar", story: "Basic" },
  { id: "toggle-group", name: "Toggle Group" },
  { id: "radio-group", name: "Radio Group" },
  { id: "select", name: "Select" },
  { id: "progress", name: "Progress" },
  { id: "bubble", name: "Bubble" },
  { id: "message", name: "Message" },
  { id: "icon-switch", name: "Icon Switch" },
  { id: "reveal-button", name: "Reveal Button", story: "Variants" },
]

const total = __COMPONENTS__.filter((id) => !HIDDEN.includes(id)).length

/** The component's first story, live. Its stories load on first hover. */
function Story({ id, story }: { id: string; story?: string }) {
  const loaded = React.use(loadComponent(id))
  const entry =
    loaded.stories.find((entry) => entry.key === story) ?? loaded.stories[0]
  if (!entry) return null
  return <StoryPreview id={id} entry={entry} loaded={loaded} />
}

type Shown = { index: number; from: "start" | "end" | null }

export function ComponentsSection() {
  const area = React.useRef<HTMLDivElement>(null)
  const items = React.useRef<(HTMLAnchorElement | null)[]>([])
  const closing = React.useRef(0)
  const [shown, setShown] = React.useState<Shown | null>(null)
  const [leaving, setLeaving] = React.useState<Shown | null>(null)
  const [at, setAt] = React.useState({ x: 0, y: 0 })

  // Starts loading every picked component's stories as the pointer arrives,
  // so the preview rarely waits.
  const prefetch = () =>
    picked.forEach(({ id }) => loadComponent(id).catch(() => {}))

  function show(index: number) {
    window.clearTimeout(closing.current)
    const item = items.current[index]
    const box = area.current
    if (item && box) {
      const a = item.getBoundingClientRect()
      const b = box.getBoundingClientRect()
      setAt({ x: a.left + a.width / 2 - b.left, y: a.top - b.top })
    }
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

  return (
    <section
      aria-label="Components"
      className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-5 py-24 sm:px-8"
    >
      <div className="flex max-w-3xl flex-col gap-4">
        <h2 className="text-hero font-medium text-balance">
          {total} components, all of them themed.
        </h2>
        <p className="text-hero-body text-muted-foreground">
          Buttons and inputs, charts and calendars, chat bubbles and command
          menus. Each one has a page with every variant.
        </p>
      </div>

      <div
        ref={area}
        className="relative border-y py-6"
        onPointerEnter={prefetch}
        onPointerLeave={hide}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) hide()
        }}
      >
        <ul className="-mx-4 flex flex-wrap gap-y-2">
          {picked.map(({ id, name }, index) => (
            <li key={id}>
              <a
                ref={(node) => {
                  items.current[index] = node
                }}
                href={`${links.showcase}#/${id}`}
                onPointerEnter={() => show(index)}
                onFocus={() => show(index)}
                className={cn(
                  "block rounded-item px-4 py-1 text-title whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                  shown?.index === index && "text-foreground"
                )}
              >
                {name}
              </a>
            </li>
          ))}
        </ul>

        {shown && (
          <div
            data-testid="component-preview"
            // Centred above the hovered name, kept inside the rows, and moved
            // to the next name rather than reopened. A look, not a target: the
            // pointer passes through it to the names it covers.
            style={{
              left: `clamp(9rem, ${at.x}px, calc(100% - 9rem))`,
              top: at.y,
            }}
            className="pointer-events-none absolute z-overlay -mt-3 w-72 -translate-x-1/2 -translate-y-full animate-in overflow-hidden rounded-floating border bg-popover text-popover-foreground shadow-floating transition-[left,top] duration-(--duration-moderate) ease-standard fade-in-0 zoom-in-95"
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
                  onAnimationEnd={() => setLeaving(null)}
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
          </div>
        )}
      </div>

      <Button
        size="lg"
        variant="outline"
        className="self-start"
        nativeButton={false}
        render={<a href={links.showcase} />}
      >
        Browse all {total}
        <ArrowUpRightIcon />
      </Button>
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
  return (
    <div
      // Its own slide only, not an animation inside the story.
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onAnimationEnd?.()
      }}
      className={cn(
        "absolute inset-0 flex items-center justify-center p-4 duration-(--duration-moderate) ease-standard [&>*]:max-w-full",
        className
      )}
    >
      {/* Full width, so stories that fill their parent (a slider, a select)
          get room up to their own limit, centred. */}
      <div className="grid w-full justify-items-center">
        <React.Suspense fallback={<Spinner />}>
          <Story id={id} story={story} />
        </React.Suspense>
      </div>
    </div>
  )
}
