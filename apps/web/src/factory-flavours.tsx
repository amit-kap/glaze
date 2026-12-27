import * as React from "react"
import { flushSync } from "react-dom"
import { ArrowUpRightIcon } from "lucide-react"
import { Bar, BarChart, XAxis } from "recharts"

import { Button } from "@amit-kap/glaze/components/button"
import { Calendar } from "@amit-kap/glaze/components/calendar"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@amit-kap/glaze/components/chart"
import { Input } from "@amit-kap/glaze/components/input"
import { Label } from "@amit-kap/glaze/components/label"
import { SegmentedControl } from "@amit-kap/glaze/components/segmented-control"
import { Switch } from "@amit-kap/glaze/components/switch"
import { useScene } from "./use-scene"
import { type Flavour, flavours } from "./flavours"
import { links, newTab } from "./links"
import { type FlavourState, wipeTheme } from "./v2-flavours"

/*
 * The flavours, in a shop's display counter: a donut in each one's glaze behind
 * the glass, and the main components in the window below, in the flavour that is
 * on. Pick a donut and it jumps; once it lies still, its flavour runs down over
 * the whole page, the factory included.
 */

const makeCounter = async (host: HTMLElement) =>
  (await import("./factory-counter")).createCounter(host)

/** From the click to the wipe when no donut jumps, in milliseconds. */
const BEAT = 200

/** A field, a choice, a switch and buttons. */
function Order({ onSprinkles }: { onSprinkles: (some: boolean) => void }) {
  const id = React.useId()
  const [size, setSize] = React.useState("6")
  return (
    <div className="flex min-w-0 flex-col justify-between">
      <div className="flex flex-col gap-2">
        <Label htmlFor={id}>Name on the box</Label>
        <Input id={id} defaultValue="Donut shop" />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Donuts in it</Label>
        <SegmentedControl
          label="Donuts in it"
          fullWidth
          value={size}
          onValueChange={setSize}
          options={["1", "6", "12"].map((value) => ({ value, label: value }))}
        />
      </div>
      {/* It is about the donuts on the counter: they get theirs, or lose them. */}
      <Label className="flex items-center justify-between">
        Extra sprinkles
        <Switch defaultChecked onCheckedChange={onSprinkles} />
      </Label>
      <div className="flex gap-2">
        <Button size="lg" className="flex-1">
          Place order
        </Button>
        <Button size="lg" variant="outline">
          Cancel
        </Button>
      </div>
    </div>
  )
}

const never = () => () => {}

function Day() {
  const [day, setDay] = React.useState<Date | undefined>(() => new Date())
  // Today is another day than the build's, so the pre-rendered page has only
  // the calendar's room.
  const here = React.useSyncExternalStore(
    never,
    () => true,
    () => false
  )
  if (!here) return <div className="w-56" />
  return (
    <Calendar
      mode="single"
      selected={day}
      onSelect={setDay}
      className="-mt-2 self-start p-0 [--cell-size:--spacing(8)]"
    />
  )
}

const week = [
  { day: "Mon", sold: 46 },
  { day: "Tue", sold: 62 },
  { day: "Wed", sold: 40 },
  { day: "Thu", sold: 74 },
  { day: "Fri", sold: 88 },
  { day: "Sat", sold: 104 },
  { day: "Sun", sold: 68 },
]
const sales: ChartConfig = { sold: { label: "Donuts", color: "var(--brand)" } }

function Sold({ radius }: { radius: number }) {
  // The bars' corners follow the theme's, as every item's do.
  const round = Math.min(12, radius * 12)
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Label>Donuts sold</Label>
      <ChartContainer config={sales} className="aspect-auto min-h-0 flex-1">
        <BarChart accessibilityLayer data={week} margin={{ left: 0, right: 0 }}>
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            interval={0}
            tickFormatter={(day: string) => day[0]}
          />
          <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          <Bar
            dataKey="sold"
            fill="var(--color-sold)"
            radius={[round, round, 0, 0]}
          />
        </BarChart>
      </ChartContainer>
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
  // The picked donut jumps first; the page wipes to its flavour after.
  const [picked, setPicked] = React.useState<Flavour["id"] | null>(null)
  const [host, counter] = useScene("counter", makeCounter)

  function pick(item: Flavour) {
    if (picked || item.id === flavour.id) return
    const jump = counter.current?.pick(item.id) ?? 0
    flushSync(() => setPicked(item.id))
    window.setTimeout(
      () =>
        wipeTheme(() => {
          onChange({ flavour: item, radius: item.radius })
          setPicked(null)
        }),
      Math.max(BEAT, jump * 1000)
    )
  }

  return (
    <section
      aria-label="Themes"
      className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-6 px-8 pt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="flex max-w-3xl flex-col gap-4">
          <h2 className="text-hero font-medium text-balance">
            One library. Pick a flavour.
          </h2>
          {/* One sentence a line, so a wrap never lands mid-thought. */}
          <p className="text-hero-body text-balance text-muted-foreground">
            <span className="block">
              Pick one and this whole page changes with it, the factory above
              included.
            </span>
            <span className="block">
              A theme is a short block of CSS on one attribute.
            </span>
          </p>
        </div>
        <Button
          size="lg"
          variant="outline"
          className="mt-1.5"
          nativeButton={false}
          render={<a href={links.showcase} {...newTab} />}
        >
          Browse Showcase
          <ArrowUpRightIcon />
        </Button>
      </div>

      {/* The counter is as wide as the words' column, with its top, which juts
          out over the front. */}
      <div
        ref={host}
        data-on={flavour.id}
        className="relative isolate px-2.5 pt-64 pb-7"
      >
        <div className="absolute inset-x-2.5 top-0 z-2 grid h-69 grid-cols-4 px-6">
          {flavours.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === (picked ?? flavour.id)}
              data-testid={`flavour-${item.id}`}
              onClick={() => pick(item)}
              onPointerEnter={() => counter.current?.hover(item.id)}
              onPointerLeave={() => counter.current?.hover(null)}
              className="flex rounded-container outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {/* Wears the flavour, so its donut is drawn in that theme's
                  colours. The words are on the donut's sign. */}
              <span
                data-donut={item.id}
                data-name={item.name}
                data-note={item.note}
                data-theme={item.id}
                className="dark flex-1"
              >
                <span className="sr-only">
                  {item.name}: {item.note}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div data-front className="px-8 pt-11 pb-6">
          <div
            data-window
            data-theme={flavour.id}
            data-testid="flavour-preview"
            style={{ "--radius": `${radius}rem` } as React.CSSProperties}
            className="light grid h-88 grid-cols-[1fr_auto_1.15fr] gap-x-18 bg-background px-14 py-10 font-sans text-foreground"
          >
            <Order onSprinkles={(some) => counter.current?.sprinkle(some)} />
            <Day />
            <Sold radius={radius} />
          </div>
        </div>
      </div>
    </section>
  )
}
