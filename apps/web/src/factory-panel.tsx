import * as React from "react"
import {
  CheckIcon,
  CopyIcon,
  RotateCcwIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { Label } from "@amit-kap/glaze/components/label"
import { Slider } from "@amit-kap/glaze/components/slider"
import { Switch } from "@amit-kap/glaze/components/switch"
import {
  defaultLayouts,
  LARGE,
  type Item,
  type Layout,
  type Screen,
} from "./factory-layout"

/*
 * Dev only: places the factory by hand. Drag a thing to move it, or drag
 * anywhere else to move the whole scene; the sliders do the rest. The layout
 * persists in this browser, and "Copy" hands it back as JSON. Laptops and large
 * screens each have their own; the panel changes the one that shows.
 */

const storageKeys: Record<Screen, string> = {
  laptop: "glaze-factory-layout-3",
  large: "glaze-factory-layout-large",
}

type Tree = { [key: string]: Tree | number | boolean }

/** Only what differs from `base`, so new defaults show for all the rest. */
function changes(now: Tree, base: Tree): Tree {
  const out: Tree = {}
  for (const [key, value] of Object.entries(now)) {
    const was = base[key]
    if (typeof value === "object" && typeof was === "object") {
      const inner = changes(value, was)
      if (Object.keys(inner).length) out[key] = inner
    } else if (value !== was) out[key] = value
  }
  return out
}

function merge(base: Tree, over: Tree): Tree {
  const out = { ...base }
  for (const [key, value] of Object.entries(over)) {
    const was = base[key]
    out[key] =
      typeof value === "object" && typeof was === "object"
        ? merge(was, value)
        : value
  }
  return out
}

type Layouts = Record<Screen, Layout>

const large = matchMedia(`(min-width: ${LARGE}px)`)
const currentScreen = (): Screen => (large.matches ? "large" : "laptop")
const watchScreen = (changed: () => void) => {
  large.addEventListener("change", changed)
  return () => large.removeEventListener("change", changed)
}

function savedLayout(screen: Screen) {
  const base = defaultLayouts[screen]
  try {
    const saved = JSON.parse(localStorage.getItem(storageKeys[screen]) ?? "{}")
    return merge(base, saved) as Layout
  } catch {
    return base
  }
}

/** The layout for this window's width, a way to change it, and which it is. */
export function useLayout() {
  const screen = React.useSyncExternalStore(watchScreen, currentScreen)
  const [layouts, setLayouts] = React.useState<Layouts>(() => ({
    laptop: savedLayout("laptop"),
    large: savedLayout("large"),
  }))
  React.useEffect(() => {
    for (const each of ["laptop", "large"] as const)
      localStorage.setItem(
        storageKeys[each],
        JSON.stringify(changes(layouts[each], defaultLayouts[each]))
      )
  }, [layouts])
  const setLayout = React.useCallback(
    (next: React.SetStateAction<Layout>) =>
      setLayouts((all) => {
        const now = currentScreen()
        return {
          ...all,
          [now]: typeof next === "function" ? next(all[now]) : next,
        }
      }),
    []
  )
  return [layouts[screen], setLayout, screen] as const
}

const names: Record<Item, string> = {
  boxes: "Box stack",
  scooter: "Scooter",
  door: "Door",
  moonWindow: "Moon window",
  window: "Second window",
  clock: "Clock",
  lamp: "Lamp",
  backSack: "Back sack",
  frontSack: "Front sack",
}

function Control({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between gap-2 text-body">
        <span>{label}</span>
        <span className="text-muted-foreground tabular-nums">
          {Number(value.toFixed(2))}
        </span>
      </div>
      <Slider
        aria-label={label}
        value={value}
        min={min}
        max={max}
        step={step}
        onValueChange={(next) =>
          onChange(Array.isArray(next) ? next[0] : (next as number))
        }
      />
    </div>
  )
}

export function Panel({
  layout,
  setLayout,
  screen,
  item,
  setItem,
  open,
  setOpen,
}: {
  layout: Layout
  setLayout: React.Dispatch<React.SetStateAction<Layout>>
  screen: Screen
  item: Item
  setItem: (item: Item) => void
  open: boolean
  setOpen: (open: boolean) => void
}) {
  const [copied, setCopied] = React.useState(false)
  const id = React.useId()
  const place = layout.items[item]
  const setScene = (next: Partial<Layout["scene"]>) =>
    setLayout((l) => ({ ...l, scene: { ...l.scene, ...next } }))
  const setPlace = (next: Partial<typeof place>) =>
    setLayout((l) => ({
      ...l,
      items: { ...l.items, [item]: { ...l.items[item], ...next } },
    }))
  async function copy() {
    try {
      await navigator.clipboard.writeText(JSON.stringify({ screen, ...layout }))
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard blocked: the layout is still kept in this browser.
    }
  }
  if (!open)
    return (
      <Button
        variant="secondary"
        className="fixed inset-e-4 bottom-4 z-fixed"
        onClick={() => setOpen(true)}
      >
        <SlidersHorizontalIcon />
        Arrange
      </Button>
    )
  return (
    <aside
      aria-label="Arrange the scene"
      className="fixed inset-e-4 bottom-4 z-fixed flex max-h-[calc(100svh-2rem)] w-60 flex-col gap-4 overflow-y-auto rounded-container border bg-card p-4 text-card-foreground"
    >
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="font-medium">
            {screen === "large" ? "Large screens" : "Laptops"}
          </span>
          <span className="text-body text-muted-foreground">
            {screen === "large" ? `${LARGE}px and wider` : `Under ${LARGE}px`}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Close"
          onClick={() => setOpen(false)}
        >
          <XIcon />
        </Button>
      </div>
      <Control
        label="Left / right"
        value={layout.scene.x}
        min={-600}
        max={600}
        step={1}
        onChange={(x) => setScene({ x })}
      />
      <Control
        label="Up / down"
        value={layout.scene.y}
        min={-400}
        max={400}
        step={1}
        onChange={(y) => setScene({ y })}
      />
      <Control
        label="Zoom"
        value={layout.scene.zoom}
        min={0.5}
        max={2}
        step={0.01}
        onChange={(zoom) => setScene({ zoom })}
      />
      <Control
        label="Right wall"
        value={layout.back}
        min={-50}
        max={-16}
        step={0.1}
        onChange={(back) => setLayout((l) => ({ ...l, back }))}
      />
      <Control
        label="Left wall"
        value={layout.wall}
        min={-40}
        max={0}
        step={0.1}
        onChange={(wall) => setLayout((l) => ({ ...l, wall }))}
      />
      {(["width", "depth"] as const).map((side) => (
        <Control
          key={side}
          label={`Light ${side}`}
          value={layout.light[side]}
          min={0.3}
          max={2}
          step={0.01}
          onChange={(value) =>
            setLayout((l) => ({ ...l, light: { ...l.light, [side]: value } }))
          }
        />
      ))}
      <select
        aria-label="Object"
        value={item}
        onChange={(event) => setItem(event.target.value as Item)}
        className="h-control-md rounded-control border bg-background px-2 font-medium"
      >
        {Object.entries(names).map(([key, name]) => (
          <option key={key} value={key}>
            {name}
          </option>
        ))}
      </select>
      <Control
        label="Size"
        value={place.size}
        min={0.4}
        max={2}
        step={0.01}
        onChange={(size) => setPlace({ size })}
      />
      <Control
        label="Turn"
        value={place.turn}
        min={-180}
        max={180}
        step={1}
        onChange={(turn) => setPlace({ turn })}
      />
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>Show</Label>
        <Switch
          id={id}
          checked={!place.hidden}
          onCheckedChange={(on) => setPlace({ hidden: !on })}
        />
      </div>
      <div className="flex gap-2">
        <Button className="flex-1" onClick={copy}>
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button
          variant="secondary"
          className="flex-1"
          onClick={() => setLayout(defaultLayouts[screen])}
        >
          <RotateCcwIcon />
          Reset
        </Button>
      </div>
    </aside>
  )
}
