import * as React from "react"
import { flushSync } from "react-dom"

import { Label } from "@amit-kap/glaze/components/label"
import { Slider } from "@amit-kap/glaze/components/slider"
import { cn } from "@amit-kap/glaze/lib/utils"
import { Board, type Flavour, flavours } from "./flavours"

/*
 * v2's flavours section. Picking a flavour re-themes the whole page under the
 * top bar (the hero, its conveyor drawing and the board of real components
 * here), because a Glaze theme is one attribute on <html>.
 */

export type FlavourState = {
  flavour: Flavour
  radius: number
}

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Runs a theme change as a view transition: the new theme grows as a circle
 * from the pointer, over the old one. Falls back to an instant change.
 */
export function revealFrom(
  event: React.MouseEvent<HTMLElement>,
  change: () => void
) {
  if (!document.startViewTransition || reducedMotion()) return change()
  const { clientX: x, clientY: y } = event
  const radius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y)
  )
  const transition = document.startViewTransition(() => flushSync(change))
  transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${radius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 700,
        easing: "cubic-bezier(0.2, 0, 0, 1)",
        pseudoElement: "::view-transition-new(root)",
      }
    )
  })
}

function FlavourButton({
  flavour,
  selected,
  onSelect,
}: {
  flavour: Flavour
  selected: boolean
  onSelect: (event: React.MouseEvent<HTMLButtonElement>) => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-testid={`flavour-${flavour.id}`}
      onClick={onSelect}
      className={cn(
        "group/flavour flex items-center gap-3 rounded-container border bg-card p-3 text-start transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected ? "border-foreground" : "hover:bg-muted"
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
        <span className="text-title font-medium">{flavour.name}</span>
        <span className="truncate text-caption text-muted-foreground">
          {flavour.note}
        </span>
      </span>
    </button>
  )
}

/** The theme's own lines of CSS, with the corner radius as set. */
function ThemeCode({ flavour, radius }: FlavourState) {
  const rem = radius.toFixed(3).replace(/0+$/, "").replace(/\.$/, "")
  const lines = flavour.css.map((line) =>
    line.startsWith("--radius:") ? `--radius: ${rem}rem;` : line
  )
  return (
    <pre className="overflow-x-auto rounded-container bg-muted p-4 font-mono text-caption text-muted-foreground">
      <code>
        <span className="text-foreground">{`[data-theme="${flavour.id}"] {`}</span>
        {"\n"}
        {lines.map((line) => `  ${line}\n`).join("")}
        <span className="text-foreground">{"}"}</span>
      </code>
    </pre>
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
  return (
    <section
      aria-label="Themes"
      className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-5 py-24 sm:px-8"
    >
      <div className="flex max-w-3xl flex-col gap-4">
        <h2 className="text-hero font-medium text-balance">
          One library. Pick a flavour.
        </h2>
        <p className="text-hero-body text-muted-foreground">
          Pick one and this whole page changes with it, the drawing above
          included. A theme is a short block of CSS on one attribute.
        </p>
      </div>

      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {flavours.map((item) => (
              <FlavourButton
                key={item.id}
                flavour={item}
                selected={item.id === flavour.id}
                onSelect={(event) =>
                  item.id !== flavour.id &&
                  revealFrom(event, () =>
                    onChange({ flavour: item, radius: item.radius })
                  )
                }
              />
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="flavour-radius">Corners</Label>
              <span className="font-mono text-caption text-muted-foreground">
                {radius}rem
              </span>
            </div>
            <Slider
              id="flavour-radius"
              aria-label="Corners"
              min={0}
              max={1.5}
              step={0.125}
              value={radius}
              onValueChange={(value) =>
                onChange({ flavour, radius: value as number })
              }
            />
          </div>

          <ThemeCode flavour={flavour} radius={radius} />
        </div>

        <div
          data-testid="flavour-preview"
          className="relative isolate h-[42rem] overflow-hidden rounded-container border bg-background font-sans shadow-floating"
        >
          <div className="flex h-10 items-center gap-2 border-b px-4">
            <span className="size-2.5 rounded-pill bg-border" />
            <span className="size-2.5 rounded-pill bg-border" />
            <span className="size-2.5 rounded-pill bg-border" />
            <code className="ms-3 font-mono text-caption text-muted-foreground">
              {`<html data-theme="${flavour.id}">`}
            </code>
          </div>
          <div className="h-full overflow-hidden p-4 sm:p-6">
            <Board />
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-background to-transparent" />
        </div>
      </div>
    </section>
  )
}
