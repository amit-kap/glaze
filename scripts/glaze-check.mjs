// Fails when a component in packages/ui uses a class the token contract
// forbids (spec: "Writing components"). Components listed in ALLOWLIST are
// not converted yet; the list only shrinks.
//
// The typography rules (docs/architecture.md, "Typography") also cover the
// stories, the showcase and Studio, and CSS and style objects, not only class
// strings; the home page (apps/web) has its own art direction and is left out.
//
// Stories and the showcase are held to the same contract, since they are the
// code people copy into real UIs. There only class strings are checked
// (className values and cn/cva/clsx arguments), so prose is ignored.
// Usage: node scripts/glaze-check.mjs

import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"
import ts from "typescript"

const root = new URL("..", import.meta.url).pathname
const dir = join(root, "packages/ui/src/components/")
const consumers = [
  "apps/storybook/src/stories",
  "apps/showcase/src",
  "apps/studio/src",
  "apps/web/src",
].map((d) => join(root, d))

const ALLOWLIST = new Set([])

const B = String.raw`(?<=^|[\s"':!])`
const E = String.raw`(?=$|[\s"'!/])`
const forbidden = [
  [
    `rounded(?:-[trblse]{1,2})?-(?:xs|sm|md|lg|xl|2xl|3xl|4xl|full)`,
    "use rounded-item / -control / -floating / -container / -pill",
  ],
  [
    `rounded(?:-[trblse]{1,2})?-\\[(?!inherit\\])[^\\]]*\\]`,
    "use a family radius or a component token",
  ],
  [
    `text-(?:xs|sm|lg|xl|[2-9]xl)`,
    "use text-caption / -body / -title / -heading / -display",
  ],
  [`font-(?:semibold|bold|extrabold|black)`, "use font-strong"],
  [
    `shadow-(?:2xs|xs|sm|md|lg|xl|2xl)`,
    "use shadow-raised / -floating / -modal",
  ],
  [`duration-(?!0\\b)\\d+`, "use duration-(--duration-*) or a component token"],
  [
    `ease-(?:in|out|in-out)`,
    "use ease-standard / -emphasized / -exit / -enter",
  ],
  [
    `transition-all`,
    "name the properties: transition (colour, opacity, shadow, transform) or transition-[…]",
  ],
  [
    `(?:(?:duration|delay|ease|transition|animate)-\\[|\\[(?:transition|animation)(?:-[a-z-]+)?:)[^\\]]*(?:\\d(?:ms|s)\\b|cubic-bezier)[^\\]]*\\]`,
    "literal timing: use a motion token or a component token",
  ],
  [
    `(?:-?(?:p[lr]|m[lr]|scroll-[mp][lr]|left|right)-[^\\s"'!]+|border-[lr](?:-[^\\s"'!]+)?|rounded-(?:[lr]|[tb][lr])(?:-[^\\s"'!]+)?|text-(?:left|right)|float-(?:left|right))`,
    "physical direction: use ps/pe, ms/me, inset-s/-e, border-s/-e, rounded-s/-e, text-start/-end",
  ],
  [
    `-?(?:start|end)-[^\\s"'!]+`,
    "deprecated in Tailwind 4.3: use inset-s / inset-e",
  ],
  [
    `(?:bg|text|border|ring|fill|stroke|outline|from|to|via)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d+)`,
    "use colour system tokens",
  ],
].map(([re, hint]) => [new RegExp(`${B}${re}${E}`, "g"), hint])

// Library only: these utilities ship with the next release, and stories, the
// showcase and Studio use fixture sizes that are not component decisions.
const libraryOnly = [
  [`z-(?:10|20|30|40|50)`, "use z-raised / -sticky / -fixed / -overlay"],
  [
    `text-base`,
    "use text-body (textControl in lib/control-styles for text entry)",
  ],
  [
    `(?:[a-z-]+:)*cursor-not-allowed`,
    "the base layer sets the disabled cursor",
  ],
  [
    `(?:[a-z-]+:)*(?:aria-invalid|user-invalid):(?:border|ring)-destructive(?:/\\d+)?`,
    "use the control state tokens (lib/control-styles)",
  ],
  [`opacity-50`, "use opacity-disabled"],
  [
    `animate-(?:spin|pulse|caret-blink)`,
    "use animate-loop-spin / -pulse / -blink: their cycle is a token and reduced motion is handled",
  ],
  [
    `leading-(?!none(?=$|[\\s"'!/]))[^\\s"'!]+`,
    "line height comes from the size token: delete leading-* (only leading-none for a one-line label in a fixed box)",
  ],
  [
    `(?:\\[&[>_]svg[^\\]\\s]*\\]|\\*:\\[svg[^\\]]*\\])[^\\s"'!]*:size-[0-9.]+`,
    "icon size: use --icon-size or a component token",
  ],
  [
    `\\[--[a-z][a-z0-9-]*:[^\\]]*(?:(?:[1-9]\\d*(?:\\.\\d+)?|0*\\.\\d+)(?:px|rem|em|dvh|vh|%)\\b|#[0-9a-fA-F]{3,8})[^\\]]*\\]`,
    "literal custom property: use a component token or a calc on --space",
  ],
  [
    `z-\\[[^\\]]*\\b\\d+\\b[^\\]]*\\]`,
    "literal z-index: use z-raised / -sticky / -fixed / -overlay or a token",
  ],
  [
    `(?:[whpm][trblxyse]?|size|min-[wh]|max-[wh]|gap(?:-[xy])?|inset(?:-[xyse])?|top|bottom|translate-[xy]|border|ring|outline)-\\[-?[0-9.]+(?:px|rem|em)\\]`,
    "literal size: use the spacing scale or a size token",
  ],
  [
    `(?:bg|text|border|ring|fill|stroke|outline|from|to|via)-\\[(?:#|rgba?\\(|hsla?\\(|oklch\\()[^\\]]*\\]`,
    "literal colour: use a colour token",
  ],
  [`(?:bg|text)-\\[(?:Canvas|CanvasText)\\]`, "use colour system tokens"],
].map(([re, hint]) => [new RegExp(`${B}${re}${E}`, "g"), hint])

// Deliberate exceptions, each with its reason. Matched against the whole
// class, variants included.
const exceptions = [
  [
    /(?:side|swipe-direction)=(?:left|right)/,
    "tied to a physical side prop (sheet, sidebar, drawer, tooltip)",
  ],
  [
    /(?:^|:)left-1\/2$/,
    "centring with -translate-x-1/2, which has no logical form",
  ],
  [
    /^-(?:left|right)-12$/,
    "carousel arrows: placed beside physical arrow icons",
  ],
  [
    /rounded-tl-item-sm/,
    "navigation-menu indicator: a rotated square, not text-relative",
  ],
  [/offcanvas.*left-full/, "sidebar rail: follows the physical sidebar side"],
  [
    /(?:^|:)bg-black\/\d+$/,
    "photo scrim: darkens an image the same way in every theme",
  ],
  [
    /\*:\[svg:not\(\[class\*='size-'\]\)\]:size-6$/,
    "alert-dialog media icon: a 24px glyph in a 40px box",
  ],
]

// Typography rules (docs/architecture.md, "Typography"): two text colours, no
// uppercase, no letter-spacing on text. A size with a line-height modifier
// (text-body/5) is a leading override, not a colour, so it is not matched here.
const sizes =
  "micro|caption|body|title|heading|display|poster|wordmark|ribbon|xs|sm|base|lg|xl|[2-9]xl"
const typography = [
  [
    `text-(?!(?:${sizes})/)[a-z][a-z0-9-]*/(?:\\d+(?:\\.\\d+)?|\\[[^\\]]*\\])`,
    "faded text: use text-foreground or text-muted-foreground (a status colour is its own token, never an opacity step)",
  ],
  [
    `uppercase`,
    "no uppercase: write sentence case and let size, weight and text-muted-foreground carry the hierarchy",
  ],
  [
    `capitalize`,
    "no case transforms: write the text in sentence case and let size, weight and text-muted-foreground carry the hierarchy",
  ],
  [
    `\\[text-transform:uppercase\\]`,
    "no uppercase: write sentence case and let size, weight and text-muted-foreground carry the hierarchy",
  ],
  [
    `tracking-(?!shortcut(?:$|[\\s"'!]))[^\\s"'!]+`,
    "no letter-spacing on text: delete it (only keyboard shortcut hints use tracking-shortcut)",
  ],
  [
    `\\[letter-spacing:[^\\]]*\\]`,
    "no letter-spacing on text: delete it (only keyboard shortcut hints use tracking-shortcut)",
  ],
  // Not typography, but a plain word too: checked here, where only strings that
  // read like classes count, so "shadow" in a label or a comment is left alone.
  [`shadow`, "use shadow-raised / -floating / -modal"],
].map(([re, hint]) => [new RegExp(`${B}${re}${E}`, "g"), hint])
const uppercaseHint = typography[1][1]
const trackingHint = typography[3][1]

// The one place letter-spacing is kept: the Glaze wordmark is a drawing set in
// the brand face, and its tight spacing is part of the drawing (without it the
// letters visibly open up). The library's tracking-heading utility stays
// defined because it shipped in 0.5.0 and apps may use it; the class itself is
// forbidden inside Glaze. Matched by file and exact value, nothing looser.
const letterSpacingExceptions = [
  ["apps/studio/src/app.css", "-0.045em"],
  ["packages/ui/src/styles/base.css", "var(--tracking-heading)"],
]

const typographyScopes = [
  "packages/ui/src/components",
  "packages/ui/src/lib",
  "packages/ui/src/styles",
  "apps/storybook/src",
  "apps/storybook/.storybook",
  "apps/showcase/src",
  "apps/studio/src",
].map((d) => join(root, d))

const filesIn = (d, test) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f)
    return statSync(p).isDirectory() ? filesIn(p, test) : test(p) ? [p] : []
  })

let problems = 0
for (const file of readdirSync(dir)
  .filter((f) => f.endsWith(".tsx"))
  .sort()) {
  if (ALLOWLIST.has(file)) continue
  const lines = readFileSync(join(dir, file), "utf8").split("\n")
  lines.forEach((line, i) => {
    // cn must come from lib/utils, which knows the Glaze utilities; the bare
    // package merges text-body away as if it were a colour.
    if (/from "cn"/.test(line)) {
      console.log(
        `${file}:${i + 1}  import from "cn"  → import { cn } from "@amit-kap/glaze/lib/utils"`
      )
      problems++
    }
    if (
      /(?:<[A-Z]\w*Icon\b|Icon\s+className)/.test(line) &&
      !line.trim().startsWith("//") &&
      /\bsize-(?:3|3\.5|4|4\.5|5|6|10)\b/.test(line)
    ) {
      console.log(
        `${file}:${i + 1}  literal icon size  → use size-(--icon-size) or a component token`
      )
      problems++
    }
    for (const [re, hint] of [...forbidden, ...libraryOnly]) {
      for (const m of line.matchAll(re)) {
        const cls =
          line.slice(0, m.index).match(/[^\s"'`]*$/)[0] +
          m[0] +
          line.slice(m.index + m[0].length).match(/^[^\s"'`]*/)[0]
        if (exceptions.some(([ex]) => ex.test(cls))) continue
        console.log(`${file}:${i + 1}  ${m[0]}  → ${hint}`)
        problems++
      }
    }
  })
}

const tsxFiles = (d) => filesIn(d, (p) => p.endsWith(".tsx"))

// String literals that hold classes: a className value, or any argument of
// cn/cva/clsx/cx, including strings nested in their objects and conditionals.
function classStrings(sf) {
  const out = []
  const collect = (node) => {
    if (ts.isStringLiteralLike(node)) out.push(node)
    else if (ts.isTemplateExpression(node))
      out.push(node.head, ...node.templateSpans.map((s) => s.literal))
    ts.forEachChild(node, collect)
  }
  const visit = (node) => {
    if (
      ts.isJsxAttribute(node) &&
      node.name.getText() === "className" &&
      node.initializer
    )
      collect(node.initializer)
    else if (
      ts.isPropertyAssignment(node) &&
      node.name.getText() === "className"
    )
      collect(node.initializer)
    else if (
      ts.isCallExpression(node) &&
      /^(cn|cva|clsx|cx)$/.test(node.expression.getText())
    )
      node.arguments.forEach(collect)
    else ts.forEachChild(node, visit)
  }
  visit(sf)
  return out
}

for (const file of consumers.flatMap(tsxFiles).sort()) {
  const sf = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true
  )
  for (const node of classStrings(sf)) {
    const text = node.text
    const line = sf.getLineAndCharacterOfPosition(node.getStart()).line + 1
    for (const [re, hint] of forbidden) {
      for (const m of text.matchAll(re)) {
        const cls =
          text.slice(0, m.index).match(/[^\s]*$/)[0] +
          m[0] +
          text.slice(m.index + m[0].length).match(/^[^\s]*/)[0]
        if (exceptions.some(([ex]) => ex.test(cls))) continue
        console.log(`${relative(root, file)}:${line}  ${m[0]}  → ${hint}`)
        problems++
      }
    }
  }
}

// Typography: class strings, style objects, and CSS. Besides the strings that
// are plainly classes (above), any other string that reads like a class list
// counts (a shared `const display = "font-medium tracking-tight"`, the
// *-styles.ts files); prose that merely says "uppercase" does not.
const looksLikeClasses = (text) => {
  const tokens = text.trim().split(/\s+/)
  if (tokens.some((t) => /[.,;?]$/.test(t))) return false
  return tokens.filter((t) => /[-:[/]/.test(t)).length * 2 >= tokens.length
}
const typographyStrings = (sf) => {
  const nodes = new Set(classStrings(sf))
  const visit = (node) => {
    if (ts.isStringLiteralLike(node) && looksLikeClasses(node.text))
      nodes.add(node)
    else if (ts.isTemplateExpression(node))
      [node.head, ...node.templateSpans.map((x) => x.literal)].forEach(
        (n) => looksLikeClasses(n.text) && nodes.add(n)
      )
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return nodes
}
const report = (file, line, found, hint) => {
  console.log(`${relative(root, file)}:${line}  ${found}  → ${hint}`)
  problems++
}
const styleProp = {
  letterSpacing: "letter-spacing",
  "letter-spacing": "letter-spacing",
  textTransform: "text-transform",
  "text-transform": "text-transform",
}
const strip = (code) =>
  code.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "))
const lineAt = (text, index) => text.slice(0, index).split("\n").length

for (const file of typographyScopes
  .flatMap((d) =>
    filesIn(d, (p) => /\.(tsx?|css)$/.test(p) && !p.endsWith(".d.ts"))
  )
  .sort()) {
  const code = readFileSync(file, "utf8")
  if (file.endsWith(".css")) {
    const css = strip(code)
    for (const m of css.matchAll(/letter-spacing\s*:\s*([^;}]+)/g)) {
      const value = m[1].trim()
      if (value.includes("--tracking-shortcut")) continue
      if (
        letterSpacingExceptions.some(
          ([f, v]) => relative(root, file) === f && value === v
        )
      )
        continue
      report(
        file,
        lineAt(css, m.index),
        `letter-spacing: ${value}`,
        trackingHint
      )
    }
    for (const m of css.matchAll(/text-transform\s*:\s*uppercase/g))
      report(file, lineAt(css, m.index), m[0], uppercaseHint)
    for (const apply of css.matchAll(/@apply\s[^;]*/g))
      for (const [re, hint] of typography)
        for (const m of apply[0].matchAll(re))
          report(file, lineAt(css, apply.index), m[0], hint)
    continue
  }
  const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
  for (const node of typographyStrings(sf)) {
    const line = sf.getLineAndCharacterOfPosition(node.getStart()).line + 1
    for (const [re, hint] of typography)
      for (const m of node.text.matchAll(re)) {
        const cls = node.text.slice(0, m.index).match(/[^\s]*$/)[0] + m[0]
        if (exceptions.some(([ex]) => ex.test(cls))) continue
        report(file, line, m[0], hint)
      }
  }
  const visit = (node) => {
    const name =
      (ts.isPropertyAssignment(node) ||
        ts.isShorthandPropertyAssignment(node) ||
        ts.isJsxAttribute(node)) &&
      styleProp[node.name.getText().replace(/['"]/g, "")]
    if (name) {
      const value = (node.initializer?.getText() ?? "").replace(/['"{}\s]/g, "")
      const line = sf.getLineAndCharacterOfPosition(node.getStart()).line + 1
      if (name === "letter-spacing" && !value.includes("--tracking-shortcut"))
        report(file, line, node.getText(), trackingHint)
      if (name === "text-transform" && value === "uppercase")
        report(file, line, node.getText(), uppercaseHint)
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
}

// Client components: a published file that calls a React hook, creates a
// context or sets an event handler must start with "use client", or importing
// it into a server component (Next.js) fails. useRender is exempt: Base UI
// skips its own hooks on the server, so a file that only calls it (badge,
// button-group, ...) renders in a server component and stays unmarked, which
// also keeps its exported cva helpers (buttonVariants) callable from the server.
const clientScopes = ["components", "lib", "hooks", "theme"].map((d) =>
  join(root, "packages/ui/src", d)
)
const clientHint =
  'add "use client" as the first line (it uses hooks, context or event handlers)'
const serverSafeHooks = new Set(["useRender"])
for (const file of clientScopes
  .flatMap((d) =>
    filesIn(
      d,
      (p) =>
        /\.tsx?$/.test(p) &&
        !p.endsWith(".d.ts") &&
        !/\.(stories|test)\./.test(p)
    )
  )
  .sort()) {
  const sf = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true
  )
  const first = sf.statements[0]
  if (
    first &&
    ts.isExpressionStatement(first) &&
    ts.isStringLiteral(first.expression) &&
    first.expression.text === "use client"
  )
    continue
  let found
  const visit = (node) => {
    if (found) return
    if (ts.isCallExpression(node)) {
      const name = node.expression.getText().replace(/^React\./, "")
      if (
        (/^use[A-Z]\w*$/.test(name) && !serverSafeHooks.has(name)) ||
        name === "createContext"
      )
        found = [node, name]
    } else if (ts.isJsxAttribute(node) && /^on[A-Z]/.test(node.name.getText()))
      found = [node, node.name.getText()]
    if (!found) ts.forEachChild(node, visit)
  }
  visit(sf)
  if (found)
    report(
      file,
      sf.getLineAndCharacterOfPosition(found[0].getStart()).line + 1,
      found[1],
      clientHint
    )
}

// Inline style objects in the library: physical properties and literal
// sizes/colours bypass the class contract, so they are checked like classes.
const styleScopes = ["components", "lib"].map((d) =>
  join(root, "packages/ui/src", d)
)
const physicalStyle = new Set([
  "left",
  "right",
  "marginLeft",
  "marginRight",
  "paddingLeft",
  "paddingRight",
  "borderLeft",
  "borderRight",
  "textAlign",
])
const valueOf = (node) => node.initializer.getText()
for (const file of styleScopes
  .flatMap((d) => filesIn(d, (p) => /\.tsx?$/.test(p) && !p.endsWith(".d.ts")))
  .sort()) {
  const code = readFileSync(file, "utf8")
  const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
  let styleDepth = 0
  const visit = (node) => {
    let inStyle = styleDepth > 0
    if (ts.isJsxAttribute(node) && node.name.getText() === "style") {
      styleDepth++
      inStyle = true
      ts.forEachChild(node, visit)
      styleDepth--
      return
    }
    if (inStyle && ts.isPropertyAssignment(node)) {
      const key = node.name.getText().replace(/['"]/g, "")
      const line = sf.getLineAndCharacterOfPosition(node.getStart()).line + 1
      const styleException =
        (relative(root, file).endsWith("color-picker.tsx") &&
          key === "left" &&
          valueOf(node).includes("hsva")) ||
        (relative(root, file).endsWith("color-picker.tsx") &&
          node.getText().includes("--"))
      if (physicalStyle.has(key) && !styleException)
        report(
          file,
          line,
          `style.${key}`,
          "physical direction: use a logical property such as insetInlineStart / marginInlineStart / textStart"
        )
      const value = node.initializer.getText()
      if (
        /(?:(?:[1-9]\d*(?:\.\d+)?|0*\.\d+)(?:px|rem|em)\b|#[0-9a-fA-F]{3,8}\b)/.test(
          value
        )
      )
        report(
          file,
          line,
          `style.${key}`,
          "literal size or colour in a style object: use a token"
        )
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
}

if (problems) {
  console.error(
    `\n${problems} problem(s): forbidden class or style (see the spec's "Writing components") or a missing "use client".`
  )
  process.exit(1)
}
console.log("Token check passed.")
