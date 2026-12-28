import * as React from "react"

import {
  dialDefaults,
  dialTokens,
  dialMotionTokens,
  generatedFor,
  motionFor,
  scaleShapeTokens,
  scaleShapeValue,
  scaleTypeTokens,
  scaleTypeValue,
  toneTypeTokens,
  toneTypeValue,
  type Dials,
} from "./dials"
import {
  autoInk,
  canonical,
  changed,
  chartFrom,
  countChanges,
  defaults,
  follows,
  sameColor,
  tokens,
  type Color,
  type Mode,
  type Theme,
} from "./theme"
import {
  countMotionChanges,
  motionDefaults,
  sameMotion,
  motionTokens,
  type MotionValues,
} from "./motion"
import {
  countShapeChanges,
  isModeShadow,
  migrateShadowDark,
  sameShape,
  shadowDarkDefaults,
  shadowDefault,
  shapeDefaults,
  shapeTokens,
  type ShadowValues,
  type ShapeValues,
} from "./shape"
import {
  countTypeChanges,
  sameType,
  toCss as typeCss,
  typeDefaults,
  typeTokens,
  type TypeValues,
} from "./typography"

const storageKey = "glaze-studio-draft-v1"

type Unlinked = Record<Mode, string[]>

const noLinks: Unlinked = { light: [], dark: [] }

const onlyTokens = (
  colors: Record<string, Color> | undefined,
  fallback: Record<string, Color>
) =>
  Object.fromEntries(
    tokens.map((token) => [token, colors?.[token] ?? fallback[token]])
  )

// Values Nova has since changed. A saved theme holds every colour, so one of
// these in a row nobody took over was never set, and follows Nova.
const formerDefaults: Record<Mode, Record<string, Color>> = {
  light: {
    "muted-foreground": "oklch(0.54 0 0)",
    destructive: "oklch(0.577 0.245 27.325)",
  },
  dark: {
    "chart-1": "oklch(0.87 0 0)",
    "chart-2": "oklch(0.556 0 0)",
    "chart-3": "oklch(0.439 0 0)",
    "chart-4": "oklch(0.371 0 0)",
    "chart-5": "oklch(0.269 0 0)",
  },
}

function followNova(
  theme: Record<string, Color>,
  unlinked: string[],
  mode: Mode
) {
  for (const [token, former] of Object.entries(formerDefaults[mode]))
    if (!unlinked.includes(token) && sameColor(theme[token], canonical(former)))
      theme[token] = defaults[mode][token]
  return theme
}

export type Stored = {
  theme: Theme
  unlinked: Unlinked
  type: TypeValues
  shape: ShapeValues
  /** The dark elevations; a draft saved before they were separate has none. */
  shapeDark?: ShadowValues
  motion: MotionValues
  dials: Dials
}

const onlyTypeTokens = (values: TypeValues | undefined): TypeValues =>
  Object.fromEntries(
    typeTokens.map((token) => [token, values?.[token] ?? typeDefaults[token]])
  )

const onlyMotionTokens = (values: MotionValues | undefined): MotionValues =>
  Object.fromEntries(
    motionTokens.map((token) => [
      token,
      values?.[token] ?? motionDefaults[token],
    ])
  )

const onlyShapeTokens = (values: ShapeValues | undefined): ShapeValues =>
  Object.fromEntries(
    shapeTokens.map((token) => [token, values?.[token] ?? shapeDefaults[token]])
  )

const onlyShadowDark = (
  values: ShadowValues | undefined,
  shape: ShapeValues
): ShadowValues =>
  values
    ? Object.fromEntries(
        Object.keys(shadowDarkDefaults).map((token) => [
          token,
          values[token] ?? shadowDarkDefaults[token],
        ])
      )
    : migrateShadowDark(shape)

export const fresh = (): Stored => ({
  theme: defaults,
  unlinked: noLinks,
  type: typeDefaults,
  shape: shapeDefaults,
  shapeDark: shadowDarkDefaults,
  motion: motionDefaults,
  dials: dialDefaults,
})

/**
 * A stored neutrals dial. Drafts saved when it offered Warm and Cool carry a
 * fixed hue; those now follow the brand, the only tint left.
 */
function migrateNeutrals(stored: Dials["neutrals"] | undefined) {
  if (!stored) return dialDefaults.neutrals
  return stored.strength > 0 && stored.brand === undefined
    ? { ...stored, brand: true }
    : stored
}

/** A stored draft as the panel can use it: only tokens it still offers. */
export function sanitize(stored: Partial<Stored> | null | undefined): Stored {
  if (!stored?.theme) return fresh()
  const dials: Dials = {
    neutrals: migrateNeutrals(stored.dials?.neutrals),
    tone: stored.dials?.tone ?? 0,
    scale: stored.dials?.scale ?? 0,
    motion: stored.dials?.motion ?? "none",
    weights: stored.dials?.weights ?? null,
  }
  // Settle on load, so a draft saved before a follow rule existed (charts
  // following Brand, for one) catches up with it.
  const colors = (mode: Mode) => {
    const theme = followNova(
      onlyTokens(stored.theme![mode], defaults[mode]),
      stored.unlinked?.[mode] ?? [],
      mode
    )
    const unlinked = keepSetFollowers(
      theme,
      stored.unlinked?.[mode] ?? [],
      mode
    )
    return { theme: settle(theme, unlinked, mode, dials), unlinked }
  }
  const light = colors("light")
  const dark = colors("dark")
  const shape = onlyShapeTokens(stored.shape)
  return {
    theme: { light: light.theme, dark: dark.theme },
    unlinked: { light: light.unlinked, dark: dark.unlinked },
    type: onlyTypeTokens(stored.type),
    shape,
    shapeDark: onlyShadowDark(stored.shapeDark, shape),
    motion: onlyMotionTokens(stored.motion),
    dials,
  }
}

/**
 * A row set by hand before it became a follower stays the user's: anything
 * neither Nova's value nor the one it would follow counts as taken over.
 */
function keepSetFollowers(
  theme: Record<string, Color>,
  unlinked: string[],
  mode: Mode
) {
  const kept = Object.entries(follows)
    .filter(
      ([child, parent]) =>
        !unlinked.includes(child) &&
        !sameColor(theme[child], defaults[mode][child]) &&
        !sameColor(theme[child], followed(mode, child, theme[parent]))
    )
    .map(([child]) => child)
  return kept.length ? [...unlinked, ...kept] : unlinked
}

function read(): Stored {
  try {
    return sanitize(JSON.parse(localStorage.getItem(storageKey) ?? "null"))
  } catch {
    return fresh()
  }
}

/** The value a following row takes from its source: ink gets the readable end. */
function followed(mode: Mode, child: string, source: Color): Color {
  if (child === "brand-ink") return autoInk(source)
  if (child.startsWith("chart-")) return chartFrom(mode, child, source)
  return source
}

/** Apply the follow rules to one mode's colours, a pass per level of the chain. */
function settle(
  colors: Record<string, Color>,
  unlinked: string[],
  mode: Mode,
  dials: Dials
) {
  // A dial fills in only the colours the user has not taken over.
  for (const token of dialTokens) {
    if (unlinked.includes(token)) continue
    const made = generatedFor(mode, token, dials, colors.brand)
    if (made) colors[token] = made
  }

  for (let pass = 0; pass < 4; pass++) {
    let moved = false
    for (const [child, parent] of Object.entries(follows)) {
      // A row the user unlinked is theirs, not the rule's.
      if (unlinked.includes(child)) continue
      const next = followed(mode, child, colors[parent])
      if (sameColor(colors[child], next)) continue
      colors[child] = next
      moved = true
    }
    if (!moved) break
  }
  return colors
}

/** Colours for both modes after a dial moves: untouched ones follow it. */
const redial = (current: Stored, dials: Dials) => {
  const colors = (mode: Mode) => {
    const unlinked = current.unlinked[mode]
    const base = { ...current.theme[mode] }
    // A colour no dial reaches any more goes back to Nova.
    for (const token of dialTokens)
      if (
        !unlinked.includes(token) &&
        !generatedFor(mode, token, dials, base.brand)
      )
        base[token] = defaults[mode][token]
    return settle(base, unlinked, mode, dials)
  }
  return { light: colors("light"), dark: colors("dark") }
}

const without = (list: string[], token: string) =>
  list.filter((item) => item !== token)

/**
 * The draft theme: two independent colour sets, the overrides derived by
 * comparing against Nova, and the follow rules that keep action colours tied
 * to identity until the user takes one over.
 */
export function useThemeDraft() {
  const [draft, setDraft] = React.useState(read)
  const { theme, unlinked, type, shape, shapeDark, motion, dials } = draft

  React.useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(draft))
  }, [draft])

  /** A row differs from Nova when its value isn't the default. */
  const overridden = React.useCallback(
    (mode: Mode, token: string) => changed(mode, token, theme[mode][token]),
    [theme]
  )

  /** The row this one copies, until the user takes it over. */
  const following = React.useCallback(
    (mode: Mode, token: string) =>
      follows[token] && !unlinked[mode].includes(token) ? follows[token] : null,
    [unlinked]
  )

  const setColor = React.useCallback(
    (mode: Mode, token: string, value: Color) => {
      // The picker can write hex, rgb or hsl; Glaze stores OKLCH, so
      // convert once here and the whole draft stays in one notation.
      const color = canonical(value)
      setDraft((current) => {
        // Taking over a following row breaks its link, unless the value it
        // lands on is the one it would have followed anyway.
        const parent = follows[token]
        const staysLinked =
          parent !== undefined &&
          sameColor(color, followed(mode, token, current.theme[mode][parent]))
        // A colour a dial generates is taken over the same way, unless the
        // value lands on the one the dial would have made.
        const generated = generatedFor(
          mode,
          token,
          current.dials,
          current.theme[mode].brand
        )
        const nextUnlinked =
          staysLinked || (generated && sameColor(color, generated))
            ? without(current.unlinked[mode], token)
            : (parent || generated) && !current.unlinked[mode].includes(token)
              ? [...current.unlinked[mode], token]
              : current.unlinked[mode]
        return {
          ...current,
          theme: {
            ...current.theme,
            [mode]: settle(
              { ...current.theme[mode], [token]: color },
              nextUnlinked,
              mode,
              current.dials
            ),
          },
          unlinked: { ...current.unlinked, [mode]: nextUnlinked },
        }
      })
    },
    []
  )

  /** Back to Nova, and back under the rule if the row has a source. */
  const resetColor = React.useCallback((mode: Mode, token: string) => {
    setDraft((current) => {
      const nextUnlinked = without(current.unlinked[mode], token)
      return {
        ...current,
        theme: {
          ...current.theme,
          [mode]: settle(
            { ...current.theme[mode], [token]: defaults[mode][token] },
            nextUnlinked,
            mode,
            current.dials
          ),
        },
        unlinked: { ...current.unlinked, [mode]: nextUnlinked },
      }
    })
  }, [])

  const resetGroup = React.useCallback((mode: Mode, groupTokens: string[]) => {
    setDraft((current) => {
      const nextUnlinked = current.unlinked[mode].filter(
        (token) => !groupTokens.includes(token)
      )
      return {
        ...current,
        theme: {
          ...current.theme,
          [mode]: settle(
            {
              ...current.theme[mode],
              ...Object.fromEntries(
                groupTokens.map((token) => [token, defaults[mode][token]])
              ),
            },
            nextUnlinked,
            mode,
            current.dials
          ),
        },
        unlinked: { ...current.unlinked, [mode]: nextUnlinked },
      }
    })
  }, [])

  /** Move a dial: every neutral not taken over follows it, in both modes. */
  const setNeutrals = React.useCallback((neutrals: Dials["neutrals"]) => {
    setDraft((current) => {
      const dials = { ...current.dials, neutrals }
      return { ...current, dials, theme: redial(current, dials) }
    })
  }, [])

  /**
   * Move the quiet-to-bold slider. Colours follow like the neutrals do. Type
   * follows too, except a value the user set by hand: it is theirs when it
   * isn't what the slider last made.
   */
  const setTone = React.useCallback((tone: number) => {
    setDraft((current) => {
      const dials = { ...current.dials, tone }
      const made = (token: string, at: number) =>
        at === 0
          ? typeDefaults[token]
          : typeCss(token, toneTypeValue(token, at, current.dials.weights))
      const nextType = { ...current.type }
      for (const token of toneTypeTokens)
        if (
          sameType(token, current.type[token], made(token, current.dials.tone))
        )
          nextType[token] = made(token, tone)
      return {
        ...current,
        dials,
        type: nextType,
        theme: redial(current, dials),
      }
    })
  }, [])

  /**
   * Set the body font. The tone weights follow the weights the font has, so a
   * font without a 500 doesn't leave Tone asking for one; a weight set by hand
   * is kept.
   */
  const setTypeface = React.useCallback(
    (value: string, weights: number[] | null) => {
      setDraft((current) => {
        const made = (token: string, available: number[] | null) =>
          current.dials.tone === 0
            ? typeDefaults[token]
            : typeCss(
                token,
                toneTypeValue(token, current.dials.tone, available)
              )
        const nextType: TypeValues = {
          ...current.type,
          "typeface-sans": value,
        }
        for (const token of toneTypeTokens)
          if (
            sameType(
              token,
              current.type[token],
              made(token, current.dials.weights)
            )
          )
            nextType[token] = made(token, weights)
        return {
          ...current,
          dials: { ...current.dials, weights },
          type: nextType,
        }
      })
    },
    []
  )

  const setType = React.useCallback(
    (token: string, value: string) => {
      // The body font carries the weights it has; any other way of setting it
      // means every weight is there.
      if (token === "typeface-sans") return setTypeface(value, null)
      setDraft((current) => ({
        ...current,
        type: { ...current.type, [token]: value },
      }))
    },
    [setTypeface]
  )

  // The body font goes back through setType, so the weights a Google font
  // brought with it go too.
  const resetType = React.useCallback(
    (tokens: string[]) => {
      for (const token of tokens) setType(token, typeDefaults[token])
    },
    [setType]
  )

  // An elevation is kept per mode: an edit made while previewing dark goes to
  // the dark value, any other to the light (shared) one.
  const setShape = React.useCallback(
    (token: string, value: string, mode: Mode = "light") => {
      setDraft((current) =>
        mode === "dark" && isModeShadow(token)
          ? {
              ...current,
              shapeDark: { ...current.shapeDark!, [token]: value },
            }
          : { ...current, shape: { ...current.shape, [token]: value } }
      )
    },
    []
  )

  const resetShape = React.useCallback(
    (tokens: string[], mode: Mode = "light") => {
      for (const token of tokens)
        setShape(token, shadowDefault(token, mode), mode)
    },
    [setShape]
  )

  const setMotion = React.useCallback((token: string, value: string) => {
    setDraft((current) => ({
      ...current,
      motion: { ...current.motion, [token]: value },
    }))
  }, [])

  const resetMotion = React.useCallback((tokens: string[]) => {
    setDraft((current) => ({
      ...current,
      motion: {
        ...current.motion,
        ...Object.fromEntries(tokens.map((t) => [t, motionDefaults[t]])),
      },
    }))
  }, [])

  /**
   * Move the comfortable-to-compact slider. Spacing, radius and text size
   * follow it, except a value the user set by hand: it is theirs when it
   * isn't what the slider last made.
   */
  const setScale = React.useCallback((scale: number) => {
    setDraft((current) => {
      const before = current.dials.scale
      const nextShape = { ...current.shape }
      for (const token of scaleShapeTokens)
        if (
          sameShape(token, current.shape[token], scaleShapeValue(token, before))
        )
          nextShape[token] = scaleShapeValue(token, scale)
      const nextType = { ...current.type }
      for (const token of scaleTypeTokens)
        if (sameType(token, current.type[token], scaleTypeValue(token, before)))
          nextType[token] = scaleTypeValue(token, scale)
      return {
        ...current,
        dials: { ...current.dials, scale },
        shape: nextShape,
        type: nextType,
      }
    })
  }, [])

  /** Pick how much character the motion has; hand-set values are kept. */
  const setMotionDial = React.useCallback((motionDial: Dials["motion"]) => {
    setDraft((current) => {
      const nextMotion = { ...current.motion }
      for (const token of dialMotionTokens)
        if (
          sameMotion(
            token,
            current.motion[token],
            motionFor(token, current.dials.motion)
          )
        )
          nextMotion[token] = motionFor(token, motionDial)
      return {
        ...current,
        dials: { ...current.dials, motion: motionDial },
        motion: nextMotion,
      }
    })
  }, [])

  /** Back to Nova everywhere: both modes, type, shape, motion, every rule. */
  const resetAll = React.useCallback(() => {
    setDraft({
      theme: defaults,
      unlinked: noLinks,
      type: typeDefaults,
      shape: shapeDefaults,
      shapeDark: shadowDarkDefaults,
      motion: motionDefaults,
      dials: dialDefaults,
    })
  }, [])

  /** Replace the draft with a saved theme, dropping tokens no longer offered. */
  const load = React.useCallback((stored: Stored) => {
    setDraft(sanitize(stored))
  }, [])

  /** Number of edits, across modes, type, shape and motion: the counter. */
  const changes = React.useMemo(
    () =>
      countChanges(theme) +
      countTypeChanges(type) +
      countShapeChanges(shape, shapeDark) +
      countMotionChanges(motion),
    [theme, type, shape, shapeDark, motion]
  )

  return {
    stored: draft,
    load,
    theme,
    dials,
    setNeutrals,
    setTone,
    setScale,
    setMotionDial,
    unlinked,
    type,
    setType,
    setTypeface,
    resetType,
    shape,
    shapeDark: shapeDark!,
    setShape,
    resetShape,
    motion,
    setMotion,
    resetMotion,
    overridden,
    following,
    setColor,
    resetColor,
    resetGroup,
    resetAll,
    changes,
  }
}

export type Draft = ReturnType<typeof useThemeDraft>
