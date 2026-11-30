import * as React from "react"
import {
  CheckIcon,
  CopyIcon,
  RotateCcwIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { Input } from "@amit-kap/glaze/components/input"
import { Label } from "@amit-kap/glaze/components/label"
import { Slider } from "@amit-kap/glaze/components/slider"
import { Switch } from "@amit-kap/glaze/components/switch"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@amit-kap/glaze/components/tabs"
import { defaultIcing, type Drip, type IcingSettings } from "./icing"

/*
 * v2 only: on-screen controls for the top bar's icing, on the left so the
 * drips on the right stay in view. Each value has a slider and an exact
 * number; anything changed from the default gets its own reset, and each tab
 * and the whole panel reset too. Settings persist in this browser; "Copy"
 * puts them on the clipboard as JSON to hand back.
 */

const storageKey = "glaze-v2-icing"

export function useIcingSettings() {
  const [settings, setSettings] = React.useState<IcingSettings>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null")
      if (!saved) return defaultIcing
      // Older saves lack newer settings; fill them from the defaults.
      return {
        ...defaultIcing,
        ...saved,
        drips: defaultIcing.drips.map((drip, i) => ({
          ...drip,
          ...saved.drips?.[i],
        })),
      }
    } catch {
      return defaultIcing
    }
  })
  React.useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(settings))
  }, [settings])
  return [settings, setSettings] as const
}

type Range = { label: string; min: number; max: number; step: number }

function Control({
  label,
  min,
  max,
  step,
  value,
  initial,
  onChange,
}: Range & {
  value: number
  initial: number
  onChange: (value: number) => void
}) {
  const id = React.useId()
  const set = (next: number) => {
    if (Number.isNaN(next)) return
    // Round to the step, so typed and dragged values stay clean.
    const places = (String(step).split(".")[1] ?? "").length
    onChange(Number(Math.min(max, Math.max(min, next)).toFixed(places)))
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Label htmlFor={id} className="me-auto">
          {label}
        </Label>
        {value !== initial && (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Reset ${label}`}
            onClick={() => onChange(initial)}
          >
            <RotateCcwIcon />
          </Button>
        )}
        <Input
          id={id}
          size="mini"
          type="number"
          inputMode="decimal"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(event) => set(event.target.valueAsNumber)}
          className="w-20"
        />
      </div>
      <Slider
        aria-label={label}
        value={value}
        min={min}
        max={max}
        step={step}
        onValueChange={(next) => set(Array.isArray(next) ? next[0] : next)}
      />
    </div>
  )
}

type Key = Exclude<keyof IcingSettings, "drips">

const sections: { title: string; controls: (Range & { key: Key })[] }[] = [
  {
    title: "Top bar",
    controls: [
      { key: "barHeight", label: "Height", min: 32, max: 240, step: 1 },
    ],
  },
  {
    title: "Edge",
    controls: [
      { key: "depth", label: "Depth", min: -10, max: 60, step: 0.5 },
      { key: "wave", label: "Wave height", min: 0, max: 30, step: 0.25 },
      { key: "waveLength", label: "Wave length", min: 0.1, max: 6, step: 0.05 },
      {
        key: "wavePhase",
        label: "Wave position",
        min: -6.3,
        max: 6.3,
        step: 0.05,
      },
      { key: "ripple", label: "Ripple", min: 0, max: 2, step: 0.05 },
      { key: "softness", label: "Softness", min: 0.25, max: 20, step: 0.25 },
      { key: "threshold", label: "Gooeyness", min: 0.1, max: 0.95, step: 0.01 },
    ],
  },
  {
    title: "Lumps",
    controls: [
      { key: "lumps", label: "Size", min: 0, max: 3, step: 0.05 },
      { key: "lumpDepth", label: "Depth", min: -40, max: 40, step: 0.5 },
    ],
  },
  {
    title: "All drips",
    controls: [
      { key: "scale", label: "Scale", min: 0.2, max: 3, step: 0.05 },
      {
        key: "phoneScale",
        label: "Smallest on phones",
        min: 0.2,
        max: 1,
        step: 0.05,
      },
    ],
  },
  {
    title: "Highlight",
    controls: [
      { key: "shine", label: "Strength", min: 0, max: 1, step: 0.01 },
      { key: "shineSize", label: "Size", min: 0.1, max: 4, step: 0.05 },
      { key: "shineStretch", label: "Stretch", min: 0.5, max: 5, step: 0.05 },
      { key: "shineAngle", label: "Angle", min: -90, max: 90, step: 1 },
      { key: "shineX", label: "Across", min: -1, max: 1, step: 0.01 },
      { key: "shineY", label: "Up and down", min: -1, max: 1, step: 0.01 },
    ],
  },
]

const dripControls: (Range & { key: Exclude<keyof Drip, "on"> })[] = [
  { key: "offset", label: "From right", min: -50, max: 1400, step: 1 },
  { key: "start", label: "Hangs from", min: -20, max: 60, step: 0.5 },
  { key: "length", label: "Length", min: 1, max: 260, step: 1 },
  { key: "top", label: "Width at edge", min: 2, max: 100, step: 0.5 },
  { key: "neck", label: "Neck width", min: 1, max: 60, step: 0.5 },
  { key: "taper", label: "Taper reach", min: 0.05, max: 1, step: 0.01 },
  { key: "tip", label: "Tip size", min: 1, max: 60, step: 0.5 },
  { key: "lean", label: "Lean", min: -60, max: 60, step: 0.5 },
]

function ResetTab({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="outline" size="sm" onClick={onClick}>
      <RotateCcwIcon />
      Reset this tab
    </Button>
  )
}

export function IcingControls({
  settings,
  onChange,
}: {
  settings: IcingSettings
  onChange: (settings: IcingSettings) => void
}) {
  const [open, setOpen] = React.useState(true)
  const [copied, setCopied] = React.useState(false)

  const setDrip = (index: number, patch: Partial<Drip>) =>
    onChange({
      ...settings,
      drips: settings.drips.map((drip, i) =>
        i === index ? { ...drip, ...patch } : drip
      ),
    })

  const resetKeys = (keys: Key[]) =>
    onChange({
      ...settings,
      ...Object.fromEntries(keys.map((key) => [key, defaultIcing[key]])),
    })

  // Starts the page over from the defaults, so nothing left over from a
  // stale drawing survives.
  function resetAll() {
    localStorage.removeItem(storageKey)
    location.reload()
  }

  async function copy() {
    await navigator.clipboard.writeText(JSON.stringify(settings, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (!open) {
    return (
      <Button
        className="fixed inset-s-4 bottom-4 z-overlay"
        onClick={() => setOpen(true)}
      >
        <SlidersHorizontalIcon />
        Tune icing
      </Button>
    )
  }

  return (
    <div
      data-theme="glaze"
      className="rounded-card fixed inset-s-4 top-24 bottom-4 z-overlay flex w-80 flex-col overflow-hidden border bg-card text-card-foreground shadow-overlay"
    >
      <div className="flex items-center gap-1 border-b p-3">
        <span className="me-auto">Icing</span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Copy settings"
          onClick={copy}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </Button>
        <Button variant="outline" size="sm" onClick={resetAll}>
          <RotateCcwIcon />
          Reset all
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Close"
          onClick={() => setOpen(false)}
        >
          <XIcon />
        </Button>
      </div>
      <Tabs defaultValue="shape" className="min-h-0 flex-1 gap-0">
        <div className="border-b p-2">
          <TabsList>
            <TabsTrigger value="shape">Shape</TabsTrigger>
            {settings.drips.map((drip, index) => (
              <TabsTrigger key={index} value={`drip-${index}`}>
                {drip.on ? (
                  index + 1
                ) : (
                  <span className="text-muted-foreground">{index + 1}</span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <TabsContent value="shape" className="flex flex-col gap-6">
            {sections.map(({ title, controls }) => (
              <section key={title} className="flex flex-col gap-4">
                <h3 className="text-caption font-strong text-muted-foreground">
                  {title}
                </h3>
                {controls.map(({ key, ...control }) => (
                  <Control
                    key={key}
                    {...control}
                    value={settings[key]}
                    initial={defaultIcing[key]}
                    onChange={(value) =>
                      onChange({ ...settings, [key]: value })
                    }
                  />
                ))}
              </section>
            ))}
            <ResetTab
              onClick={() =>
                resetKeys(
                  sections.flatMap(({ controls }) =>
                    controls.map(({ key }) => key)
                  )
                )
              }
            />
          </TabsContent>
          {settings.drips.map((drip, index) => (
            <TabsContent
              key={index}
              value={`drip-${index}`}
              className="flex flex-col gap-4"
            >
              <Label className="flex items-center justify-between">
                Drip {index + 1}
                <Switch
                  checked={drip.on}
                  onCheckedChange={(on) => setDrip(index, { on })}
                />
              </Label>
              {dripControls.map(({ key, ...control }) => (
                <Control
                  key={key}
                  {...control}
                  value={drip[key]}
                  initial={defaultIcing.drips[index][key]}
                  onChange={(value) => setDrip(index, { [key]: value })}
                />
              ))}
              <ResetTab
                onClick={() => setDrip(index, defaultIcing.drips[index])}
              />
            </TabsContent>
          ))}
        </div>
      </Tabs>
    </div>
  )
}
