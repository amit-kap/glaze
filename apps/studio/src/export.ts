import {
  glazeBaseline,
  parseConfig,
  type GlazeConfigInput,
} from "@amit-kap/glaze/lib/config"

import { toneComponentVars } from "./dials"
import type { Stored } from "./draft"
import { fontCssUrl, googleFamilyOf, wantedWeights } from "./google-fonts"
import { motionChanged, motionTokens } from "./motion"
import {
  modeShadowTokens,
  shadowChanged,
  shadowDarkDefaults,
  shapeChanged,
  shapeTokens,
} from "./shape"
import { changed, followVars, tokens, type Mode } from "./theme"
import { typeChanged, typeTokens } from "./typography"

/**
 * What a theme sets beyond Nova, as plain token → value maps. The CSS and the
 * config are both written from this, so they can't drift apart.
 */
type Model = {
  light: Record<string, string>
  dark: Record<string, string>
  /** The dark elevations to write, when any elevation differs from Nova. */
  darkShadows: Record<string, string>
  /** Type, shape and motion are shared by both modes. */
  shared: Record<string, string>
  /** Component tokens the Tone slider sets. */
  components: Record<string, string>
  /** Google fonts the theme uses, as stylesheet URLs. */
  fontUrls: string[]
  /** Bundled fonts the theme uses, as the Fontsource stylesheets to import. */
  fontImports: string[]
}

/**
 * The Fontsource stylesheet that defines a bundled face ("Inter Variable").
 * Geist is Nova's own and comes with `globals.css`. Inter takes the optical
 * size file, the same family with its `opsz` axis.
 */
export function fontImportOf(css: string | undefined): string | null {
  const match = css?.trim().match(/^"([^"]+) Variable"/)
  if (!match || match[1] === "Geist") return null
  const pkg = `@fontsource-variable/${match[1].toLowerCase().replace(/ /g, "-")}`
  return match[1] === "Inter" ? `${pkg}/opsz.css` : pkg
}

/** The package to install for a font stylesheet: `pkg` or `pkg/file.css`. */
export const fontPackage = (stylesheet: string) =>
  stylesheet.split("/").slice(0, 2).join("/")

function model(stored: Stored): Model {
  // A changed colour also carries the derived colours Nova writes as
  // literals, so the exported theme follows it as the preview does.
  const colors = (mode: Mode) => {
    const edited = tokens.filter((token) =>
      changed(mode, token, stored.theme[mode][token])
    )
    return Object.fromEntries([
      ...edited.map((token) => [token, stored.theme[mode][token]]),
      ...followVars(edited).map(([token, value]) => [token.slice(2), value]),
    ])
  }

  const pick = (
    list: string[],
    values: Record<string, string>,
    isChanged: (token: string, value: string) => boolean
  ) =>
    list
      .filter((token) => isChanged(token, values[token]))
      .map((token) => [token, values[token]] as const)

  const shared = Object.fromEntries([
    ...pick(typeTokens, stored.type, typeChanged),
    ...pick(shapeTokens, stored.shape, shapeChanged),
    ...pick(motionTokens, stored.motion, motionChanged),
  ])

  // The elevations have a dark value of their own. Once the light one is set
  // (written with the shared values, which also reach dark), dark needs a value
  // of its own too, even if it is Nova's, or the light shadow would leak into it.
  const shadowDark = stored.shapeDark ?? shadowDarkDefaults
  const darkShadows = Object.fromEntries(
    modeShadowTokens
      .filter(
        (token) =>
          shapeChanged(token, stored.shape[token]) ||
          shadowChanged(token, "dark", shadowDark[token])
      )
      .map((token) => [token, shadowDark[token]])
  )

  const fontUrls = [
    ...new Set(
      ["typeface-sans", "typeface-heading"].flatMap((token) => {
        const family = googleFamilyOf(stored.type[token])
        return family && typeChanged(token, stored.type[token])
          ? [fontCssUrl(family, stored.dials.weights ?? wantedWeights)]
          : []
      })
    ),
  ]

  const fontImports = [
    ...new Set(
      ["typeface-sans", "typeface-heading", "typeface-mono"].flatMap(
        (token) => {
          const stylesheet = fontImportOf(stored.type[token])
          return stylesheet && typeChanged(token, stored.type[token])
            ? [stylesheet]
            : []
        }
      )
    ),
  ]

  return {
    light: colors("light"),
    dark: colors("dark"),
    darkShadows,
    shared,
    components: Object.fromEntries(
      Object.entries(toneComponentVars(stored.dials.tone)).map(([k, v]) => [
        k.slice(2),
        v,
      ])
    ),
    fontUrls,
    fontImports,
  }
}

/** The packages a theme's bundled fonts need installed, for the export dialog. */
export const fontPackages = (stored: Stored) => [
  ...new Set(model(stored).fontImports.map(fontPackage)),
]

const declarations = (values: Record<string, string>) =>
  Object.entries(values)
    .map(([token, value]) => `  --${token}: ${value};`)
    .join("\n")

// Nova's rules weigh up to two classes (`[data-theme="nova"].dark`, which is
// what ThemeProvider puts on the page), so each selector here weighs at least
// three and wins in any import order, with or without the attribute. The
// `:not()` adds that weight and leaves alone a section that names its own theme
// with `data-theme`. `.light` and `.dark` also force a mode on part of a page.
const ownTheme = ":not(:root [data-theme], :root [data-theme] *)"

/** The selectors of the exported rules, in the order they are written. */
export const exportSelectors = {
  shared: `:is(:root, .light, .dark)${ownTheme}`,
  /** Light mode only, so a light edit never reaches an untouched dark value. */
  light: `:is(:root:not(.dark), .light)${ownTheme}`,
  dark: `.dark${ownTheme}`,
}

/** The theme format both exports are written in. */
const formatVersion = 1

/** The theme as CSS on top of Nova: changed values only, shared and per mode. */
export function themeCss(stored: Stored, name: string) {
  const m = model(stored)
  const rule = (selector: string, ...values: Record<string, string>[]) => {
    const body = values.map(declarations).filter(Boolean).join("\n")
    return body && `${selector} {\n${body}\n}`
  }
  return [
    // The same first line the CLI writes, so either file says what it is for.
    `/* Glaze theme v${formatVersion} · baseline @amit-kap/glaze ${glazeBaseline} */`,
    `/* ${(name || "Untitled theme").replaceAll("*/", "* /")}, based on Nova */`,
    ...m.fontImports.map((stylesheet) => `@import "${stylesheet}";`),
    ...m.fontUrls.map((url) => `@import url("${url}");`),
    rule(exportSelectors.shared, m.shared, m.components),
    rule(exportSelectors.light, m.light),
    rule(exportSelectors.dark, m.dark, m.darkShadows),
  ]
    .filter(Boolean)
    .join("\n\n")
}

/** Config names are lowercase slugs that start with a letter. */
export const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/^[^a-z]+/, "") || "my-theme"

const groupOf = (key: string) =>
  key === "radius" || key.startsWith("shape-")
    ? "shape"
    : ["space-base", "control-height", "icon-stroke", "checker-size"].includes(
          key
        )
      ? "space"
      : /^(typeface|type|weight)-/.test(key)
        ? "type"
        : key.startsWith("elevation-")
          ? "elevation"
          : key.startsWith("motion-")
            ? "motion"
            : "components"

/** Whether the config schema takes these values. */
const accepts = (values: Partial<GlazeConfigInput>) => {
  try {
    parseConfig({ version: 1, name: "probe", ...values })
    return true
  } catch {
    return false
  }
}

const isColorInput = (key: string, value: string) =>
  accepts({ color: { light: { [key]: value } } })

/** The theme as a `glaze.config.json` the Glaze CLI can generate CSS from. */
export function themeConfig(stored: Stored, name: string): GlazeConfigInput {
  const m = model(stored)
  const config: GlazeConfigInput = {
    version: formatVersion,
    name: slug(name),
    extends: "nova",
  }
  const groups: Record<string, Record<string, string>> = {}
  const add = (group: string, key: string, value: string) =>
    ((groups[group] ??= {})[key] = value)
  // A setting its group has no input for (the micro size, the exit ratio) goes
  // with the component tokens, which take any name.
  for (const [key, value] of Object.entries(m.shared)) {
    const group = groupOf(key)
    const known = accepts({ [group]: { [key]: value } })
    add(known ? group : "components", key, value)
  }
  for (const [key, value] of Object.entries(m.components))
    add("components", key, value)
  // Elevations: one set when light and dark are the same, else one per mode.
  const lightShadows = Object.fromEntries(
    Object.entries(groups.elevation ?? {})
  )
  const sameShadows =
    Object.keys(m.darkShadows).length === Object.keys(lightShadows).length &&
    Object.entries(lightShadows).every(
      ([key, value]) => m.darkShadows[key] === value
    )
  delete groups.elevation
  Object.assign(config, groups)
  if (Object.keys(m.darkShadows).length || Object.keys(lightShadows).length)
    config.elevation = sameShadows
      ? lightShadows
      : {
          light: Object.keys(lightShadows).length ? lightShadows : undefined,
          dark: Object.keys(m.darkShadows).length ? m.darkShadows : undefined,
        }

  // A colour the schema has no input for is a system pin instead.
  const split = (colors: Record<string, string>) => {
    const color: Record<string, string> = {}
    const system: Record<string, string> = {}
    for (const [key, value] of Object.entries(colors))
      (isColorInput(key, value) ? color : system)[key] = value
    return { color, system }
  }
  const light = split(m.light)
  const dark = split(m.dark)
  const some = (o: object) => Object.keys(o).length > 0
  if (some(light.color) || some(dark.color))
    config.color = {
      light: some(light.color) ? light.color : undefined,
      dark: some(dark.color) ? dark.color : undefined,
    }
  if (some(light.system) || some(dark.system))
    config.system = {
      light: some(light.system) ? light.system : undefined,
      dark: some(dark.system) ? dark.system : undefined,
    }
  // The Glaze CLI @imports fonts by package; Google fonts ride in the CSS.
  if (m.fontImports.length) config.fonts = m.fontImports
  return config
}
