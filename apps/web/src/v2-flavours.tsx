import * as React from "react"
import { flushSync } from "react-dom"

import { Label } from "@amit-kap/glaze/components/label"
import { Slider } from "@amit-kap/glaze/components/slider"
import { cn } from "@amit-kap/glaze/lib/utils"
import { ButtonDemo } from "@showcase/demos/actions"
import { CalendarDemo, ChartDemo } from "@showcase/demos/data"
import { FieldDemo, SwitchDemo } from "@showcase/demos/inputs"
import { TabsDemo } from "@showcase/demos/navigation"
import { type Flavour, flavours } from "./flavours"

/*
 * v2's flavours section. Picking a flavour re-themes the whole page under the
 * top bar (the hero, its conveyor drawing and the board of real components
 * here), because a Glaze theme is one attribute on <html>.
 */

export type FlavourState = {
  flavour: Flavour
  radius: number
}

export const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

// The wipe: how long it runs, its curve, and how long each element's
// corners take to morph once the curtain reaches it. All of it fits inside
// the wipe.
const WIPE = 1000

/** The Corners slider's top value, in rem. */
const CORNERS_MAX = 1.5
const WIPE_CURVE = [0.65, 0, 0.35, 1] as const
const MORPH = 300

/** How long the picked card shows as selected before the wipe starts. */
const SELECT_BEAT = 200

/** A corner value in rem, to three places with no trailing zeros. */
function formatRem(value: number) {
  return value.toFixed(3).replace(/0+$/, "").replace(/\.$/, "")
}

/** When the curtain's edge reaches `progress` (0 top, 1 bottom), in ms. */
function curtainAt(progress: number) {
  const [x1, y1, x2, y2] = WIPE_CURVE
  const bezier = (a: number, b: number, s: number) =>
    3 * a * s * (1 - s) ** 2 + 3 * b * s ** 2 * (1 - s) + s ** 3
  let lo = 0
  let hi = 1
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2
    if (bezier(y1, y2, mid) < progress) lo = mid
    else hi = mid
  }
  return bezier(x1, x2, lo) * WIPE
}

/**
 * Times each visible rounded element's corner morph to start as the curtain
 * reaches it (`--wipe-at`, read in app.css), ending before the wipe does.
 */
function timeMorphs() {
  const timed: HTMLElement[] = []
  for (const element of document.querySelectorAll<HTMLElement>("body *")) {
    const { top, bottom } = element.getBoundingClientRect()
    if (bottom < 0 || top > innerHeight) continue
    if (getComputedStyle(element).borderTopLeftRadius === "0px") continue
    const at = curtainAt(Math.max(0, top) / innerHeight)
    const start = Math.min(Math.max(0, at - MORPH / 3), WIPE - MORPH)
    element.style.setProperty("--wipe-at", `${Math.round(start)}ms`)
    timed.push(element)
  }
  return () =>
    timed.forEach((element) => element.style.removeProperty("--wipe-at"))
}

/**
 * Runs a theme change as a view transition: the new theme wipes down over the
 * old one from the top, like a curtain, and each element's corners morph as
 * the curtain passes it. `.theme-transition` (app.css) sets that up and stays
 * on until every element has finished. Falls back to an instant change.
 */
export function wipeTheme(change: () => void) {
  if (!document.startViewTransition || reducedMotion()) return change()
  const root = document.documentElement
  const untime = timeMorphs()
  root.classList.add("theme-transition")
  const transition = document.startViewTransition(() => flushSync(change))
  transition.ready
    .then(() => {
      root.animate(
        { clipPath: ["inset(0 0 100% 0)", "inset(0)"] },
        {
          duration: WIPE,
          easing: `cubic-bezier(${WIPE_CURVE.join(", ")})`,
          pseudoElement: "::view-transition-new(root)",
        }
      )
    })
    .catch(() => {})
  transition.finished
    .then(() =>
      Promise.allSettled(
        document
          .getAnimations()
          .filter((animation) => animation instanceof CSSTransition)
          .map((animation) => animation.finished)
      )
    )
    .finally(() => {
      root.classList.remove("theme-transition")
      untime()
    })
}

function FlavourButton({
  flavour,
  selected,
  onSelect,
}: {
  flavour: Flavour
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-testid={`flavour-${flavour.id}`}
      onClick={onSelect}
      className={cn(
        "group/flavour flex items-center gap-3 rounded-container border bg-card p-3 text-start transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected ? "border-foreground/25 bg-muted" : "hover:bg-muted"
      )}
    >
      <span
        aria-hidden="true"
        style={{ backgroundColor: flavour.colour }}
        className={cn(
          "size-10 shrink-0 rounded-pill transition-transform ease-emphasized",
          selected ? "scale-110" : "group-hover/flavour:scale-105"
        )}
      />
      <span className="flex min-w-0 flex-col">
        <span
          className={cn(
            "text-title font-medium transition-colors",
            !selected &&
              "text-muted-foreground group-hover/flavour:text-foreground"
          )}
        >
          {flavour.name}
        </span>
        <span className="truncate text-caption text-muted-foreground">
          {flavour.note}
        </span>
      </span>
    </button>
  )
}

const colourValue = /^(#|oklch\(|rgb\(|hsl\()/

/** One `--name: value;` line: name, value (with a swatch if it's a colour). */
function Declaration({ line }: { line: string }) {
  const [, name, value] = line.match(/^(--[\w-]+):\s*(.*?);?$/) ?? []
  if (!name) return <span>{line}</span>
  return (
    <>
      <span className="text-muted-foreground">{name}</span>
      <span className="text-muted-foreground">: </span>
      {colourValue.test(value) && (
        <span
          aria-hidden="true"
          className="me-1.5 inline-block size-2.5 rounded-pill border align-baseline"
          style={{ backgroundColor: value }}
        />
      )}
      <span className="text-foreground">{value}</span>
      <span className="text-muted-foreground">;</span>
    </>
  )
}

/**
 * The theme's own lines of CSS, with the corner radius as set; long lines
 * wrap under their own indent, as in an editor.
 */
export function ThemeCode({ flavour, radius }: FlavourState) {
  const rem = formatRem(radius)
  const lines = flavour.css.map((line) =>
    line.startsWith("--radius:") ? `--radius: ${rem}rem;` : line
  )
  const rows: React.ReactNode[] = [
    <span className="text-foreground">{`[data-theme="${flavour.id}"] {`}</span>,
    ...lines.map((line) => <Declaration line={line} />),
    <span className="text-foreground">{"}"}</span>,
  ]
  return (
    <pre className="rounded-container bg-muted p-4 font-mono text-caption whitespace-pre-wrap">
      <code className="flex flex-col">
        {rows.map((row, index) => (
          <span
            key={index}
            className={cn(
              "wrap-anywhere",
              // Declarations sit one indent in; their wrapped lines hang
              // one further, as an editor shows them.
              index > 0 && index < rows.length - 1 && "ps-8 -indent-4"
            )}
          >
            {row}
          </span>
        ))}
      </code>
    </pre>
  )
}

function Tile({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center rounded-container border bg-card p-5">
      {children}
    </div>
  )
}

/**
 * Six main components, real ones from the library: four controls on top,
 * the chart and calendar under them.
 */
export function Board() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Tile>
          <ButtonDemo icons={false} />
        </Tile>
        <Tile>
          <SwitchDemo />
        </Tile>
        <Tile>
          <FieldDemo />
        </Tile>
        <Tile>
          <TabsDemo compact />
        </Tile>
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto]">
        <ChartDemo title="Bar chart" />
        <Tile>
          <CalendarDemo />
        </Tile>
      </div>
    </div>
  )
}

/**
 * The Corners value as shown: it follows `radius` straight away while the
 * slider is dragged, and glides to the new default over the wipe when the
 * flavour (`key`) changes.
 */
export function useGlide(radius: number, key: string) {
  const [shown, setShown] = React.useState(radius)
  const shownRef = React.useRef(radius)
  const keyRef = React.useRef(key)
  React.useEffect(() => {
    const show = (value: number) => {
      shownRef.current = value
      setShown(value)
    }
    const changed = key !== keyRef.current
    keyRef.current = key
    const from = shownRef.current
    if (!changed || reducedMotion() || from === radius) {
      show(radius)
      return
    }
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / WIPE)
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
      show(from + (radius - from) * eased)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [radius, key])
  return shown
}

/** The Corners slider; `shown` is the value on its way to `state.radius`. */
export function Corners({
  state: { flavour, radius },
  shown,
  onChange,
}: {
  state: FlavourState
  shown: number
  onChange: (next: FlavourState) => void
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label htmlFor="flavour-radius">Corners</Label>
        <span className="font-mono text-caption text-muted-foreground">
          {formatRem(shown)}rem
        </span>
      </div>
      <div className="relative">
        <Slider
          id="flavour-radius"
          aria-label="Corners"
          min={0}
          max={CORNERS_MAX}
          step={0.01}
          value={shown}
          onValueChange={(value) =>
            onChange({ flavour, radius: value as number })
          }
        />
        {/* The flavour's own corner value: a dot on the track, like a
            stop. The thumb sits inside the track's ends, so the dot
            does too; it hides while the thumb is on it. */}
        {radius !== flavour.radius && (
          <span
            aria-hidden="true"
            data-testid="corners-default"
            className="pointer-events-none absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-pill border-2 border-background bg-foreground"
            style={{
              left: `calc(var(--slider-thumb-size) / 2 + (100% - var(--slider-thumb-size)) * ${flavour.radius / CORNERS_MAX})`,
            }}
          />
        )}
      </div>
    </div>
  )
}

export function FlavourSection({
  state,
  onChange,
}: {
  state: FlavourState
  onChange: (next: FlavourState) => void
}) {
  const { flavour, radius } = state
  const shown = useGlide(radius, flavour.id)
  // The picked card shows as selected first; the page wipes to it after.
  const [picked, setPicked] = React.useState<Flavour["id"] | null>(null)

  function pick(item: Flavour) {
    if (picked || item.id === flavour.id) return
    flushSync(() => setPicked(item.id))
    window.setTimeout(() => {
      wipeTheme(() => {
        onChange({ flavour: item, radius: item.radius })
        setPicked(null)
      })
    }, SELECT_BEAT)
  }

  return (
    <section
      aria-label="Themes"
      className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-5 py-24 sm:px-8"
    >
      <div className="flex max-w-3xl flex-col gap-4">
        <h2 className="text-hero font-medium text-balance">
          One library. Pick a flavour.
        </h2>
        {/* One sentence a line, so a wrap never lands mid-thought. */}
        <p className="text-hero-body text-balance text-muted-foreground">
          <span className="block">
            Pick one and this whole page changes with it, the drawing above
            included.
          </span>
          <span className="block">
            A theme is a short block of CSS on one attribute.
          </span>
        </p>
      </div>

      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[24rem_minmax(0,1fr)]">
        {/* The controls stay beside the preview while it scrolls past. */}
        <div className="flex flex-col gap-6 self-start lg:sticky lg:top-32">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {flavours.map((item) => (
              <FlavourButton
                key={item.id}
                flavour={item}
                selected={item.id === (picked ?? flavour.id)}
                onSelect={() => pick(item)}
              />
            ))}
          </div>

          <Corners state={state} shown={shown} onChange={onChange} />

          <ThemeCode flavour={flavour} radius={shown} />
        </div>

        <div
          data-testid="flavour-preview"
          className="relative isolate overflow-hidden rounded-container border bg-background font-sans shadow-floating"
        >
          <div className="flex h-10 items-center gap-2 border-b px-4">
            <span className="size-2.5 rounded-pill bg-border" />
            <span className="size-2.5 rounded-pill bg-border" />
            <span className="size-2.5 rounded-pill bg-border" />
            <code className="ms-3 font-mono text-caption text-muted-foreground">
              {`<html data-theme="${flavour.id}">`}
            </code>
          </div>
          <div className="p-4 sm:p-6">
            <Board />
          </div>
        </div>
      </div>
    </section>
  )
}
