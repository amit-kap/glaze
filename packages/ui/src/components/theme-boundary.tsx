"use client"

import { cn } from "@amit-kap/glaze/lib/utils"
import * as React from "react"

/*
 * Theme boundary: a wrapper the page's theme does not reach.
 *
 * A theme travels by inheritance: custom properties (`--background`, `--radius`, …) and
 * inherited properties (colour, font) flow into every descendant, including through a
 * shadow root. The boundary stops both at its own element: `all: initial` resets the
 * standard properties, and every custom property the page's stylesheets declare is set
 * to `initial`, so `var(--background)` inside is as undefined as on a blank page.
 *
 * Limits, both by the platform:
 * - Selectors still match elements in the light DOM. Render the content in a shadow root
 *   (attach one to this element through `ref`) when selectors must be kept out too.
 * - A property registered with `@property` cannot be unregistered. Inside the boundary it
 *   resolves to its registered initial value. `themeBoundaryVariables().registered` lists them.
 *
 * Give the boundary layout classes only (size, position). It cannot use theme tokens itself.
 */

const SLOT = "theme-boundary"

type CustomPropertyNames = {
  /** Custom properties declared in a style rule. The boundary resets these. */
  declared: string[]
  /** Custom properties registered with `@property`. These keep their initial value. */
  registered: string[]
}

function collectFromRules(
  rules: CSSRuleList,
  declared: Set<string>,
  registered: Set<string>
) {
  for (const rule of rules) {
    if (rule instanceof CSSPropertyRule) {
      registered.add(rule.name)
      continue
    }
    if (rule instanceof CSSStyleRule) {
      for (const property of rule.style) {
        if (property.startsWith("--")) declared.add(property)
      }
    }
    // Grouping rules (@layer, @media, @supports) and nested style rules.
    if ("cssRules" in rule)
      collectFromRules(rule.cssRules as CSSRuleList, declared, registered)
  }
}

/** Every custom property the document's stylesheets declare or register. Never a hand-kept list. */
function themeBoundaryVariables(doc: Document = document): CustomPropertyNames {
  const declared = new Set<string>()
  const registered = new Set<string>()
  for (const sheet of doc.styleSheets) {
    try {
      collectFromRules(sheet.cssRules, declared, registered)
    } catch {
      // A cross-origin stylesheet cannot be read, and cannot be reset either.
    }
  }
  return { declared: [...declared].sort(), registered: [...registered].sort() }
}

const boundarySheets = new WeakMap<
  Document,
  { sheet: CSSStyleSheet; signature: string }
>()

function sheetSignature(doc: Document): string {
  let signature = ""
  for (const sheet of doc.styleSheets) {
    try {
      signature += `${sheet.cssRules.length},`
    } catch {
      signature += "x,"
    }
  }
  return signature
}

/**
 * Writes the reset rule for the document. Cheap to call again: it rebuilds only when the
 * document's stylesheets changed, for example after a lazy chunk added one.
 *
 * The rule sits in the `base` layer, below Tailwind's utilities, so layout classes passed
 * to the boundary still apply on top of `all: initial`.
 */
function syncThemeBoundary(doc: Document = document): void {
  const signature = sheetSignature(doc)
  let entry = boundarySheets.get(doc)
  if (entry?.signature === signature) return
  if (!entry) {
    entry = { sheet: new CSSStyleSheet(), signature: "" }
    boundarySheets.set(doc, entry)
    doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, entry.sheet]
  }
  const resets = themeBoundaryVariables(doc)
    .declared.map((name) => `${name}:initial;`)
    .join("")
  entry.sheet.replaceSync(
    `@layer base{[data-slot="${SLOT}"]{all:initial;display:block;${resets}}}`
  )
  entry.signature = signature
}

function ThemeBoundary({ className, ...props }: React.ComponentProps<"div">) {
  React.useLayoutEffect(() => {
    syncThemeBoundary(document)
  }, [])

  return <div data-slot={SLOT} className={cn(className)} {...props} />
}

export { syncThemeBoundary, ThemeBoundary, themeBoundaryVariables }
