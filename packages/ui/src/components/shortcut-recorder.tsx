"use client"

import * as React from "react"

import { Button } from "@amit-kap/glaze/components/button"
import { Kbd, KbdGroup } from "@amit-kap/glaze/components/kbd"
import { cn } from "@amit-kap/glaze/lib/utils"

/** One key press, as the recorder reports it. A plain object, safe to store. */
type ShortcutStroke = {
  /** `KeyboardEvent.code`: the physical key, the same in every layout. */
  code: string
  /** `KeyboardEvent.key`: what the key types in the user's layout. */
  key: string
  metaKey: boolean
  ctrlKey: boolean
  altKey: boolean
  shiftKey: boolean
}

const MODIFIERS = new Set([
  "Shift",
  "Control",
  "Alt",
  "AltGraph",
  "Meta",
  "CapsLock",
  "Fn",
])

// Keys whose chip is not what `key` or `code` says: [macOS, elsewhere].
const KEY_NAMES: Record<string, [string, string]> = {
  Enter: ["↩", "Enter"],
  NumpadEnter: ["Num ↩", "Num Enter"],
  Tab: ["⇥", "Tab"],
  Backspace: ["⌫", "Backspace"],
  Delete: ["⌦", "Delete"],
  Escape: ["Esc", "Esc"],
  Space: ["Space", "Space"],
  ArrowLeft: ["←", "Left"],
  ArrowRight: ["→", "Right"],
  ArrowUp: ["↑", "Up"],
  ArrowDown: ["↓", "Down"],
  Minus: ["-", "-"],
  Equal: ["=", "="],
  BracketLeft: ["[", "["],
  BracketRight: ["]", "]"],
  Backslash: ["\\", "\\"],
  Semicolon: [";", ";"],
  Quote: ["'", "'"],
  Comma: [",", ","],
  Period: [".", "."],
  Slash: ["/", "/"],
  Backquote: ["`", "`"],
}

// What a screen reader says for a symbol it would skip or misname.
const SPOKEN: Record<string, string> = {
  "⌘": "Command",
  "⌃": "Control",
  "⌥": "Option",
  "⇧": "Shift",
  "↩": "Return",
  "⇥": "Tab",
  "⌫": "Delete",
  "⌦": "Forward Delete",
  "←": "Left Arrow",
  "→": "Right Arrow",
  "↑": "Up Arrow",
  "↓": "Down Arrow",
}

const SYMBOL = new RegExp(`[${Object.keys(SPOKEN).join("")}]`, "g")

const speak = (keys: readonly string[]) =>
  keys
    .map((chip) =>
      chip
        .replace(SYMBOL, (symbol) => ` ${SPOKEN[symbol]} `)
        .replace(/\s+/g, " ")
        .trim()
    )
    .join(" ")

/**
 * The chips of a stroke, one per key, with the modifier names of the platform:
 * `⌃ ⌥ ⇧ ⌘` on Apple devices, `Ctrl Alt Shift Meta` elsewhere. Without a
 * platform it reads the browser's, so on a server it gives the second.
 */
function shortcutKeys(
  stroke: ShortcutStroke,
  platform: "mac" | "other" = typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/.test(navigator.platform)
    ? "mac"
    : "other"
): string[] {
  const at = platform === "mac" ? 0 : 1
  const { code, key } = stroke
  const letter = /^Key([A-Z])$/.exec(code)?.[1]
  const digit = /^(?:Digit|Numpad)(\d)$/.exec(code)?.[1]
  let name = KEY_NAMES[code]?.[at]
  // A Latin layout's own letter (A on AZERTY's KeyQ); the physical one for
  // other scripts and for what Option turns a letter into.
  if (letter) name = /^[a-z]$/i.test(key) ? key.toUpperCase() : letter
  if (digit) name = code.startsWith("Numpad") ? `Num ${digit}` : digit
  name ??= key.length === 1 ? key.toUpperCase() : key || code
  const modifiers = [
    stroke.ctrlKey && ["⌃", "Ctrl"],
    stroke.altKey && ["⌥", "Alt"],
    stroke.shiftKey && ["⇧", "Shift"],
    stroke.metaKey && ["⌘", "Meta"],
  ]
  return [...modifiers.flatMap((names) => (names ? [names[at]!] : [])), name]
}

// One listener for every recorder, added when this module loads, so it runs
// before the listeners an app adds later, capture ones on window included.
// Each answers whether the event was its own.
const recorders = new Set<(event: KeyboardEvent) => boolean>()
// Keys whose press a recorder took and that are still held: their repeats and
// release stay hidden after recording ends, so the Enter just recorded does not
// press the button again.
const taken = new Set<string>()

function swallow(event: KeyboardEvent) {
  event.stopImmediatePropagation()
  event.preventDefault()
}

function capture(event: KeyboardEvent) {
  for (const record of recorders) if (record(event)) return
  if (!taken.has(event.code)) return
  if (event.type === "keyup") taken.delete(event.code)
  // A fresh press: the release never arrived (macOS drops it under Command).
  else if (!event.repeat) return void taken.delete(event.code)
  swallow(event)
}

if (typeof window !== "undefined")
  for (const type of ["keydown", "keypress", "keyup"] as const)
    window.addEventListener(type, capture, true)

type ShortcutRecorderProps = Omit<
  React.ComponentProps<typeof Button>,
  "children" | "aria-label"
> & {
  /** What the shortcut is for, such as "Duplicate". Names the button. */
  label: string
  /** The chips to show, one per string. None shows `emptyText`. */
  keys: readonly string[]
  /**
   * Whether the next key press is the new shortcut. It listens while the button
   * has focus, which it takes when this turns true.
   */
  recording: boolean
  /** A click asks to start or stop; Esc and leaving the button ask to stop. */
  onRecordingChange: (recording: boolean) => void
  /** A press that is not Esc, Backspace alone or a modifier alone. */
  onStroke: (stroke: ShortcutStroke) => void
  /** Backspace alone: the user wants no shortcut. */
  onClear: () => void
  /** Modifiers pressed and let go with no key: not a shortcut. */
  onModifierOnly?: (stroke: ShortcutStroke) => void
  /** Shown while recording. */
  prompt?: string
  /** Shown when there is no shortcut. */
  emptyText?: string
  /** Read out when recording starts. */
  recordingHint?: string
}

const toStroke = ({
  code,
  key,
  metaKey,
  ctrlKey,
  altKey,
  shiftKey,
}: KeyboardEvent): ShortcutStroke => ({
  code,
  key,
  metaKey,
  ctrlKey,
  altKey,
  shiftKey,
})

/**
 * A button that shows a shortcut as key chips and records a new one. It draws
 * and listens; the caller knows which strokes are allowed, stores them and ends
 * the recording, in `onStroke` and `onClear`. Leave `recording` true to refuse
 * a stroke and wait for another.
 *
 * While it records, with focus on it, no other listener in the window hears the
 * keyboard. The
 * browser and the system keep some shortcuts for themselves, which never reach
 * a page: closing or opening a tab or window, switching apps or tabs, and
 * system keys such as Command+Space, the Windows key or Ctrl+Alt+Delete.
 */
function ShortcutRecorder({
  label,
  keys,
  recording,
  onRecordingChange,
  onStroke,
  onClear,
  onModifierOnly,
  prompt = "Press keys",
  emptyText = "None",
  recordingHint = "Press the new shortcut. Escape cancels, Backspace removes it.",
  variant = "outline",
  disabled,
  className,
  onClick,
  onBlur,
  ref,
  "aria-describedby": describedBy,
  ...props
}: ShortcutRecorderProps) {
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  React.useImperativeHandle(ref, () => buttonRef.current as HTMLButtonElement)
  const valueId = React.useId()
  const active = recording && !disabled
  const value = keys.length > 0 ? speak(keys) : emptyText
  // The status stays silent until the first recording, not on page load.
  const [used, setUsed] = React.useState(false)
  if (active && !used) setUsed(true)

  // The listener is set once per recording and reads the latest callbacks.
  const latest = React.useRef({
    onRecordingChange,
    onStroke,
    onClear,
    onModifierOnly,
  })
  React.useLayoutEffect(() => {
    latest.current = {
      onRecordingChange,
      onStroke,
      onClear,
      onModifierOnly,
    }
  })

  // Started from elsewhere, it takes focus. Not on mount: a page that opens
  // with a recorder already recording keeps its focus and its keys.
  const wasActive = React.useRef(active)
  React.useLayoutEffect(() => {
    if (active && !wasActive.current) buttonRef.current?.focus()
    wasActive.current = active
  }, [active])

  React.useLayoutEffect(() => {
    if (!active) return
    const button = buttonRef.current!
    // A modifier is down and no other key has followed it.
    let lone = false
    const record = (event: KeyboardEvent) => {
      // Only the focused recorder listens, so one left recording elsewhere
      // never holds the keyboard.
      const root = button.getRootNode() as Document | ShadowRoot
      if (root.activeElement !== button) return false
      // An input method owns these keys: hidden from others, left to work.
      if (event.isComposing || event.keyCode === 229) {
        lone = false
        event.stopImmediatePropagation()
        return true
      }
      swallow(event)
      const modifier = MODIFIERS.has(event.key)
      if (event.type === "keyup") {
        taken.delete(event.code)
        const held =
          event.metaKey || event.ctrlKey || event.altKey || event.shiftKey
        if (!modifier || !lone || held) return true
        lone = false
        latest.current.onModifierOnly?.(toStroke(event))
        return true
      }
      if (event.type !== "keydown") return true
      taken.add(event.code)
      if (event.repeat) return true
      lone = modifier
      if (modifier) return true
      const bare = !(
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey
      )
      if (bare && event.key === "Escape")
        latest.current.onRecordingChange(false)
      else if (bare && event.key === "Backspace") latest.current.onClear()
      else latest.current.onStroke(toStroke(event))
      return true
    }
    // A modifier held for a click is not one pressed alone.
    const click = () => {
      lone = false
    }
    recorders.add(record)
    window.addEventListener("pointerdown", click, true)
    return () => {
      recorders.delete(record)
      window.removeEventListener("pointerdown", click, true)
      // Removed while recording: tell the caller. Checked a tick later, as a
      // strict-mode remount runs this cleanup with the button still there.
      queueMicrotask(() => {
        if (!button.isConnected) latest.current.onRecordingChange(false)
      })
    }
  }, [active])

  return (
    <>
      <Button
        data-slot="shortcut-recorder"
        data-recording={active ? "" : undefined}
        variant={variant}
        disabled={disabled}
        className={cn(
          "min-w-24 data-recording:border-ring data-recording:bg-muted dark:data-recording:border-ring dark:data-recording:bg-muted",
          className
        )}
        {...props}
        ref={buttonRef}
        aria-label={label}
        aria-pressed={active}
        aria-describedby={describedBy ? `${valueId} ${describedBy}` : valueId}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          // Safari does not focus a clicked button.
          event.currentTarget.focus()
          onRecordingChange(!recording)
        }}
        onBlur={(event) => {
          onBlur?.(event)
          if (recording) onRecordingChange(false)
        }}
      >
        {active || keys.length === 0 ? (
          <span className="font-normal text-muted-foreground">
            {active ? prompt : emptyText}
          </span>
        ) : (
          // Keys read left to right in every writing direction.
          <KbdGroup dir="ltr" aria-hidden="true">
            {keys.map((key, index) => (
              <Kbd key={index}>{key}</Kbd>
            ))}
          </KbdGroup>
        )}
        <span id={valueId} hidden>
          {value}
        </span>
      </Button>
      <span role="status" className="sr-only">
        {active ? `${label}: ${recordingHint}` : used && `${label}: ${value}`}
      </span>
    </>
  )
}

export type { ShortcutRecorderProps, ShortcutStroke }
export { ShortcutRecorder, shortcutKeys }
