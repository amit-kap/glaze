import * as React from "react"

import { Bubble, BubbleContent } from "@amit-kap/glaze/components/bubble"
import { Button } from "@amit-kap/glaze/components/button"
import { Input } from "@amit-kap/glaze/components/input"
import { Label } from "@amit-kap/glaze/components/label"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@amit-kap/glaze/components/progress"
import { SegmentedControl } from "@amit-kap/glaze/components/segmented-control"
import { Slider } from "@amit-kap/glaze/components/slider"
import { Switch } from "@amit-kap/glaze/components/switch"
import { useScene } from "./factory-stage"
import { BrowseAll, ComponentNames, total } from "./v2-components"
import type { FlavourState } from "./v2-flavours"

/*
 * The components: real ones ride the factory's belt. They arrive plain, are
 * glazed, and leave with the page's theme on. Under them are the picked names.
 */

const noop = () => {}

/** Goes to a new value over half a second instead of at once. */
function useSlide(to: number) {
  const [value, setValue] = React.useState(to)
  const from = React.useRef(to)
  React.useEffect(() => {
    const first = from.current
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const x = Math.min(1, (now - start) / 600)
      from.current = first + (to - first) * (1 - (1 - x) ** 3)
      setValue(Math.round(from.current))
      if (x < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [to])
  return value
}

type Riding = {
  /** It has its theme: it switches on, fills up, moves along. */
  on: boolean
}

function Buttons() {
  return (
    <div className="flex gap-2">
      <Button>Save changes</Button>
      <Button variant="outline">Cancel</Button>
    </div>
  )
}

function Toggle({ on }: Riding) {
  return (
    <div className="flex w-full items-center justify-between">
      <span className="text-title font-medium">Notifications</span>
      <Switch aria-label="Notifications" checked={on} />
    </div>
  )
}

/** A week in bars, on the theme's chart colours. */
function Bars({ on }: Riding) {
  const days = [52, 78, 44, 92, 66, 100, 58]
  return (
    <div className="flex h-20 w-full items-end gap-2">
      {days.map((day, i) => (
        <span
          key={i}
          style={{ height: `${on ? day : day * 0.45}%` }}
          className="flex-1 rounded-t-item bg-brand transition-[height] duration-(--duration-moderate) ease-standard"
        />
      ))}
    </div>
  )
}

function Chat() {
  return (
    <div className="flex w-full flex-col gap-1.5">
      <Bubble variant="muted">
        <BubbleContent>Ship it on Friday?</BubbleContent>
      </Bubble>
      <Bubble align="end" className="self-end">
        <BubbleContent>It is live.</BubbleContent>
      </Bubble>
    </div>
  )
}

function Volume({ on }: Riding) {
  return (
    <Slider
      variant="inset"
      aria-label="Volume"
      className="w-full"
      value={useSlide(on ? 72 : 24)}
      onValueChange={noop}
    />
  )
}

function Name() {
  return (
    <div className="flex w-full flex-col gap-2">
      <Label>Project name</Label>
      <Input value="Donut shop" readOnly />
    </div>
  )
}

function Upload({ on }: Riding) {
  return (
    <Progress value={useSlide(on ? 86 : 18)} className="w-full">
      <ProgressLabel>Uploading</ProgressLabel>
      <ProgressValue className="ms-auto" />
    </Progress>
  )
}

function Range({ on }: Riding) {
  return (
    <SegmentedControl
      label="Range"
      size="default"
      value={on ? "week" : "day"}
      onValueChange={noop}
      options={[
        { value: "day", label: "Day" },
        { value: "week", label: "Week" },
        { value: "month", label: "Month" },
      ]}
    />
  )
}

const riders: ((props: Riding) => React.ReactNode)[] = [
  Buttons,
  Toggle,
  Bars,
  Chat,
  Volume,
  Name,
  Upload,
  Range,
]

/** The front of a tile, 270 by 170 pixels; the glaze hangs over its top. */
const front =
  "absolute inset-0 grid place-items-center bg-card px-7 pt-14 pb-5 text-foreground"

function Belt({ look }: { look: FlavourState }) {
  const [on, setOn] = React.useState(() => riders.map(() => false))
  const make = React.useCallback(
    async (host: HTMLElement) =>
      (await import("./factory-belt")).createBelt(host, {
        done: (i, done) =>
          setOn((was) => was.map((now, at) => (at === i ? done : now))),
      }),
    []
  )
  const [host] = useScene("belt", make)
  return (
    <div
      ref={host}
      aria-hidden="true"
      inert
      // Taller than its band: the jar stands out at the top, and on a wide screen
      // the belt runs on under the names, beside them.
      className="pointer-events-none absolute inset-x-0 -top-24 -bottom-40 -z-10 mx-auto max-w-600 min-[2400px]:mask-x-from-90%"
    >
      {riders.map((Rider, i) => (
        <div
          key={i}
          data-tile
          className="invisible absolute inset-s-0 top-0 h-42.5 w-67.5 origin-top-left"
          // Inside the tile's round corners, whatever its theme's are.
          style={{ clipPath: "inset(3px round 12px)" }}
        >
          <div data-plain data-theme="plain" className={`light ${front}`}>
            <Rider on={false} />
          </div>
          <div
            data-themed
            data-theme={look.flavour.id}
            style={{ "--radius": `${look.radius}rem` } as React.CSSProperties}
            className={`light ${front}`}
          >
            <Rider on={on[i]} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function ComponentsSection({ look }: { look: FlavourState }) {
  return (
    <section
      aria-label="Components"
      className="relative isolate overflow-x-clip"
    >
      <div className="relative mt-10 h-190">
        <Belt look={look} />
        <div className="mx-auto flex h-full w-full max-w-7xl flex-col justify-end px-5 sm:px-8">
          <div className="flex max-w-md flex-col gap-4">
            <h2 className="text-hero font-medium text-balance">
              {total} components, all of them themed.
            </h2>
            {/* One sentence a line, so a wrap never lands mid-thought. */}
            <p className="text-hero-body text-balance text-muted-foreground">
              <span className="block">
                Buttons and inputs, charts and calendars, chat bubbles and
                command menus.
              </span>
              <span className="block">
                Each one has a page with every variant.
              </span>
            </p>
          </div>
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-5 pt-12 pb-24 sm:px-8">
        <ComponentNames />
        <BrowseAll />
      </div>
    </section>
  )
}
