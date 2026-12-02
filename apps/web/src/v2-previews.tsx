import * as React from "react"
import {
  CheckCircle2Icon,
  FileTextIcon,
  MoonIcon,
  PlusIcon,
  SparklesIcon,
  SunIcon,
} from "lucide-react"

import {
  AlignmentGrid,
  type AlignmentGridValue,
} from "@amit-kap/glaze/components/alignment-grid"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@amit-kap/glaze/components/alert"
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@amit-kap/glaze/components/attachment"
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@amit-kap/glaze/components/avatar"
import { Badge } from "@amit-kap/glaze/components/badge"
import { Bubble, BubbleContent } from "@amit-kap/glaze/components/bubble"
import { ColorPicker } from "@amit-kap/glaze/components/color-picker"
import {
  GradientEditor,
  type GradientEditorValue,
} from "@amit-kap/glaze/components/gradient-editor"
import { IconSwitch } from "@amit-kap/glaze/components/icon-switch"
import { InsetSlider } from "@amit-kap/glaze/components/inset-slider"
import {
  Marker,
  MarkerContent,
  MarkerIcon,
} from "@amit-kap/glaze/components/marker"
import {
  Message,
  MessageAvatar,
  MessageContent,
} from "@amit-kap/glaze/components/message"
import { NumberField } from "@amit-kap/glaze/components/number-field"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@amit-kap/glaze/components/progress"
import { RevealButton } from "@amit-kap/glaze/components/reveal-button"
import { SegmentedControl } from "@amit-kap/glaze/components/segmented-control"
import { Spinner } from "@amit-kap/glaze/components/spinner"
import { Switch } from "@amit-kap/glaze/components/switch"
import { cn } from "@amit-kap/glaze/lib/utils"

/*
 * The components section's hover previews: one control each, in one
 * variant, playing by itself where movement shows it off (the window is a
 * look, not a target, so nothing in it can be clicked).
 */

const noop = () => {}

/** Counts up once every `ms`, for demos that step through states. */
function useTick(ms: number) {
  const [tick, setTick] = React.useState(0)
  React.useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), ms)
    return () => window.clearInterval(id)
  }, [ms])
  return tick
}

/** Eases back and forth between 0 and 1 every `ms`, frame by frame. */
function useWave(ms: number) {
  const [wave, setWave] = React.useState(0)
  React.useEffect(() => {
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      setWave((1 - Math.cos(((now - start) / ms) * Math.PI * 2)) / 2)
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [ms])
  return wave
}

function SegmentedControlPreview() {
  const options = ["day", "week", "month"] as const
  const value = options[useTick(1400) % options.length]
  return (
    <SegmentedControl
      label="Range"
      size="default"
      value={value}
      onValueChange={noop}
      options={[
        { value: "day", label: "Day" },
        { value: "week", label: "Week" },
        { value: "month", label: "Month" },
      ]}
    />
  )
}

/** Opens and closes as if hovered: `.preview-reveal` (app.css). */
function RevealButtonPreview() {
  const open = useTick(1600) % 2 === 1
  return (
    <div className={cn(open && "preview-reveal")}>
      <RevealButton label="New file" tabIndex={-1}>
        <PlusIcon />
      </RevealButton>
    </div>
  )
}

function IconSwitchPreview() {
  return (
    <IconSwitch
      aria-label="Theme"
      icon={<SunIcon />}
      checkedIcon={<MoonIcon />}
      checked={useTick(1400) % 2 === 1}
      tabIndex={-1}
    />
  )
}

function SwitchPreview() {
  return <Switch aria-label="Notifications" checked={useTick(1400) % 2 === 1} />
}

function InsetSliderPreview() {
  const value = Math.round(20 + useWave(3200) * 60)
  return (
    <InsetSlider
      aria-label="Volume"
      className="w-56"
      value={value}
      onValueChange={noop}
    />
  )
}

function NumberFieldPreview() {
  const value = Math.round(20 + useWave(3200) * 70)
  return (
    <NumberField
      aria-label="Opacity"
      className="w-32"
      unit="%"
      min={0}
      max={100}
      value={value}
      onValueChange={noop}
    />
  )
}

function ColorPickerPreview() {
  return (
    <ColorPicker
      className="w-60"
      defaultValue="#f472b6"
      compact
      hideEyedropper
    />
  )
}

function GradientEditorPreview() {
  const wave = useWave(4000)
  const value: GradientEditorValue = {
    kind: "linear",
    angle: 90,
    stops: [
      { color: "#0C8CE9", position: 0 },
      { color: "#A78BFA", position: Math.round(25 + wave * 50) },
      { color: "#F472B6", position: 100 },
    ],
  }
  return (
    <GradientEditor
      aria-label="Fill gradient"
      className="w-60"
      value={value}
      onValueChange={noop}
    />
  )
}

/** The chosen cell walks round the pad. */
function AlignmentGridPreview() {
  const path: AlignmentGridValue[] = [
    { x: "start", y: "start" },
    { x: "center", y: "start" },
    { x: "end", y: "start" },
    { x: "end", y: "center" },
    { x: "end", y: "end" },
    { x: "center", y: "end" },
    { x: "start", y: "end" },
    { x: "start", y: "center" },
  ]
  return (
    <AlignmentGrid
      aria-label="Alignment"
      value={path[useTick(700) % path.length]}
      onValueChange={noop}
    />
  )
}

function ProgressPreview() {
  const value = Math.round(10 + useWave(3600) * 85)
  return (
    <Progress value={value} className="w-56">
      <ProgressLabel>Uploading</ProgressLabel>
      <ProgressValue className="ms-auto" />
    </Progress>
  )
}

function BadgePreview() {
  return (
    <Badge>
      <SparklesIcon />
      New
    </Badge>
  )
}

function AlertPreview() {
  return (
    <Alert className="w-60">
      <CheckCircle2Icon />
      <AlertTitle>Changes saved</AlertTitle>
      <AlertDescription>Every component picked them up.</AlertDescription>
    </Alert>
  )
}

function MarkerPreview() {
  return (
    <Marker role="status">
      <MarkerIcon>
        <Spinner />
      </MarkerIcon>
      <MarkerContent className="shimmer">Thinking…</MarkerContent>
    </Marker>
  )
}

/** Initials on the theme's chart colours, so the stack shows the palette. */
function AvatarPreview() {
  const people = [
    { initials: "AK", tone: "bg-chart-1" },
    { initials: "MR", tone: "bg-chart-2" },
    { initials: "JL", tone: "bg-chart-3" },
  ]
  return (
    <AvatarGroup>
      {people.map(({ initials, tone }) => (
        <Avatar key={initials}>
          <AvatarFallback className={cn(tone, "text-background")}>
            {initials}
          </AvatarFallback>
        </Avatar>
      ))}
      <AvatarGroupCount>+3</AvatarGroupCount>
    </AvatarGroup>
  )
}

function BubblePreview() {
  return (
    <Bubble align="end" className="max-w-56">
      <BubbleContent>Ship it on Friday?</BubbleContent>
    </Bubble>
  )
}

/** Uploads, then lands, then starts again. */
function AttachmentPreview() {
  const states = ["uploading", "processing", "done"] as const
  const state = states[useTick(1500) % states.length]
  return (
    <Attachment state={state} className="w-56">
      <AttachmentMedia>
        {state === "done" ? <FileTextIcon /> : <Spinner />}
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>brand-guide.pdf</AttachmentTitle>
        <AttachmentDescription>
          {state === "done" ? "2.4 MB" : "Uploading…"}
        </AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  )
}

function MessagePreview() {
  return (
    <Message className="w-60">
      <MessageAvatar>
        <Avatar size="sm">
          <AvatarFallback>MR</AvatarFallback>
        </Avatar>
      </MessageAvatar>
      <MessageContent>
        <Bubble variant="muted">
          <BubbleContent>The build is green again.</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  )
}

/** Each picked component's preview, by its id; others show their story. */
export const previews: Record<string, () => React.ReactNode> = {
  "segmented-control": SegmentedControlPreview,
  "reveal-button": RevealButtonPreview,
  "icon-switch": IconSwitchPreview,
  switch: SwitchPreview,
  "inset-slider": InsetSliderPreview,
  "number-field": NumberFieldPreview,
  "color-picker": ColorPickerPreview,
  "gradient-editor": GradientEditorPreview,
  "alignment-grid": AlignmentGridPreview,
  progress: ProgressPreview,
  badge: BadgePreview,
  alert: AlertPreview,
  marker: MarkerPreview,
  avatar: AvatarPreview,
  bubble: BubblePreview,
  attachment: AttachmentPreview,
  message: MessagePreview,
}
