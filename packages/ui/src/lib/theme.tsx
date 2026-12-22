"use client"

import { formatColor, parseColor } from "@amit-kap/glaze/lib/color"
import * as React from "react"

// Applies the three Glaze switches (theme, mode, density) to <html> and
// remembers the viewer's choice. Spec: "Switches".

export type Mode = "light" | "dark" | "system"
export type Density = "comfortable" | "compact"

type Settings = { theme: string; mode: Mode; density: Density }

type ThemeContextValue = Settings & {
  /** The mode actually shown: "system" resolved to light or dark. */
  resolvedMode: "light" | "dark"
  setTheme: (theme: string) => void
  setMode: (mode: Mode) => void
  setDensity: (density: Density) => void
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

const darkQuery = "(prefers-color-scheme: dark)"
const noopSubscribe = () => () => {}
const clientSnapshot = () => true
const serverSnapshot = () => false
const subscribeDark = (onChange: () => void) => {
  const query = window.matchMedia(darkQuery)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}
const darkSnapshot = () => window.matchMedia(darkQuery).matches
const darkServerSnapshot = () => false

function read(storageKey: string): Partial<Settings> {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? "{}")
  } catch {
    return {}
  }
}

function write(storageKey: string, settings: Settings) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(settings))
  } catch {
    // Storage blocked (private window, disabled site data): keep in memory.
  }
}

function apply(root: HTMLElement, settings: Settings, dark: boolean) {
  root.setAttribute("data-theme", settings.theme)
  root.classList.toggle("dark", dark)
  if (settings.density === "compact")
    root.setAttribute("data-density", "compact")
  else root.removeAttribute("data-density")
}

export type ThemeProviderProps = {
  children: React.ReactNode
  /** Theme name: "nova" (built in) or a `themes/<name>.css` you import. */
  defaultTheme?: string
  defaultMode?: Mode
  defaultDensity?: Density
  /** localStorage key for the viewer's choice; `false` to not persist. */
  storageKey?: string | false
}

export function ThemeProvider({
  children,
  defaultTheme = "nova",
  defaultMode = "system",
  defaultDensity = "comfortable",
  storageKey = "glaze",
}: ThemeProviderProps) {
  // Hydration renders the defaults on both sides, like themeScript; the saved
  // choice is read after hydration, through React's own store snapshot.
  const hydrated = React.useSyncExternalStore(
    noopSubscribe,
    clientSnapshot,
    serverSnapshot
  )
  const stored = React.useMemo(
    () => (hydrated && storageKey ? read(storageKey) : {}),
    [hydrated, storageKey]
  )
  const [edits, setEdits] = React.useState<Partial<Settings>>({})
  const settings = React.useMemo<Settings>(
    () => ({
      theme: edits.theme ?? stored.theme ?? defaultTheme,
      mode: edits.mode ?? stored.mode ?? defaultMode,
      density: edits.density ?? stored.density ?? defaultDensity,
    }),
    [edits, stored, defaultTheme, defaultMode, defaultDensity]
  )
  const systemDark = React.useSyncExternalStore(
    subscribeDark,
    darkSnapshot,
    darkServerSnapshot
  )

  const resolvedMode =
    settings.mode === "system" ? (systemDark ? "dark" : "light") : settings.mode

  React.useLayoutEffect(() => {
    apply(document.documentElement, settings, resolvedMode === "dark")
    if (storageKey && hydrated) write(storageKey, settings)
  }, [settings, resolvedMode, storageKey, hydrated])

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      ...settings,
      resolvedMode,
      setTheme: (theme) => setEdits((s) => ({ ...s, theme })),
      setMode: (mode) => setEdits((s) => ({ ...s, mode })),
      setDensity: (density) => setEdits((s) => ({ ...s, density })),
    }),
    [settings, resolvedMode]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = React.useContext(ThemeContext)
  if (!context) throw new Error("useTheme must be used inside <ThemeProvider>")
  return context
}

/**
 * The colour the browser paints for a token in a mode, as `#RRGGBB`, or
 * `#RRGGBBAA` when it is translucent. `name` is with or without the dashes:
 * `"sunken"` or `"--sunken"`. The mode on screen is read as the page has it;
 * the other one as a `.light` or `.dark` part of the page paints it.
 *
 * `null` on the server, and for a token that is not set or is not a colour. It
 * reads the page as it is now, so call it in an effect, and again after the
 * theme or the mode changes.
 */
export function resolveToken(
  name: string,
  mode: "light" | "dark"
): string | null {
  if (typeof document === "undefined") return null
  const token = name.startsWith("--") ? name : `--${name}`
  const host = document.body ?? document.documentElement
  const shown = host.closest(".dark, .light")?.classList.contains("dark")
  const probe = document.createElement("div")
  // No class for the mode on screen: a `.light` or `.dark` scope would declare
  // the theme's inputs again, over a value the app set on the root.
  if (mode !== (shown ? "dark" : "light")) probe.className = mode
  probe.style.display = "none"
  // for a token that says currentColor
  probe.style.color = "var(--foreground)"
  host.append(probe)
  const style = getComputedStyle(probe)
  const value = style.getPropertyValue(token).trim()
  let painted = ""
  if (CSS.supports("color", value)) {
    // The browser converts every colour notation to sRGB, keeping the alpha;
    // a canvas would round the channels of a translucent colour.
    probe.style.backgroundColor = `color(from var(${token}) srgb r g b / alpha)`
    painted = style.backgroundColor
  }
  probe.remove()
  const color = parseColor(painted)
  return color && formatColor(color, "hex")
}

/**
 * Inline script for <head> that applies the saved switches before the page
 * paints, so a dark or themed page doesn't flash the default first.
 * Pass the same defaults and storageKey as the ThemeProvider.
 */
export function themeScript({
  defaultTheme = "nova",
  defaultMode = "system",
  defaultDensity = "comfortable",
  storageKey = "glaze",
}: Omit<ThemeProviderProps, "children"> = {}) {
  const defaults = JSON.stringify({
    theme: defaultTheme,
    mode: defaultMode,
    density: defaultDensity,
  })
  const key = JSON.stringify(storageKey || "")
  return `(function(){try{var s=${defaults},k=${key};if(k){var v=JSON.parse(localStorage.getItem(k)||"{}");for(var p in v)s[p]=v[p]}var r=document.documentElement;r.setAttribute("data-theme",s.theme);var d=s.mode==="dark"||(s.mode==="system"&&matchMedia("${darkQuery}").matches);r.classList.toggle("dark",d);if(s.density==="compact")r.setAttribute("data-density","compact")}catch(e){}})()`
}

/**
 * The `script-src` source for `themeScript(options)`, e.g. `'sha256-…'`, so
 * a page with a strict Content Security Policy can allow the inline script
 * without `'unsafe-inline'`. Pass the same options as to `themeScript`.
 * Async because it uses Web Crypto (browsers, Node 20+).
 */
export async function themeScriptHash(
  options: Omit<ThemeProviderProps, "children"> = {}
): Promise<string> {
  const bytes = new TextEncoder().encode(themeScript(options))
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes)
  let binary = ""
  for (const byte of new Uint8Array(digest)) binary += String.fromCharCode(byte)
  return `'sha256-${btoa(binary)}'`
}
