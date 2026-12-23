// Writes llms.txt and one markdown file per component for agents reading the
// Storybook build: what each component is for (the story's docs description),
// how to import it, its exports, cva variants and data-slot parts.
// Usage: node scripts/glaze-llms.mjs [outDir]   (default apps/storybook/.llms)
//        node scripts/glaze-llms.mjs --full <file>
// --full writes one file instead, for the site's /llms-full.txt: every
// component in one section, with its import, variants, parts and a short
// example taken from its stories.

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { dirname, join } from "node:path"
import ts from "typescript"

const root = new URL("..", import.meta.url).pathname
const componentsDir = join(root, "packages/ui/src/components")
const storiesDir = join(root, "apps/storybook/src/stories")
const full = process.argv[2] === "--full" ? process.argv[3] : undefined
const outDir = full
  ? undefined
  : (process.argv[2] ?? join(root, "apps/storybook/.llms"))
const pkg = JSON.parse(
  readFileSync(join(root, "packages/ui/package.json"), "utf8")
).name

const parse = (file) =>
  ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true
  )

function walk(node, visit) {
  visit(node)
  ts.forEachChild(node, (child) => walk(child, visit))
}

const propName = (p) =>
  p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))
    ? p.name.text
    : undefined
const prop = (obj, name) =>
  obj && ts.isObjectLiteralExpression(obj)
    ? obj.properties.find(
        (p) => ts.isPropertyAssignment(p) && propName(p) === name
      )?.initializer
    : undefined

function text(expr) {
  if (!expr) return undefined
  if (ts.isStringLiteralLike(expr)) return expr.text
  if (
    ts.isBinaryExpression(expr) &&
    expr.operatorToken.kind === ts.SyntaxKind.PlusToken
  ) {
    return (text(expr.left) ?? "") + (text(expr.right) ?? "")
  }
}

// A JSX expression's later lines carry the indent of where it started.
function dedent(code, column) {
  return code
    .split("\n")
    .map((line, i) =>
      i === 0 ? line : line.replace(new RegExp(`^ {0,${column}}`), "")
    )
    .join("\n")
}

// A component is name.tsx, plus name.client.tsx and name.shared.tsx where it is
// split for server components. Its exports are the ones name.tsx has.
function readComponent(slug) {
  const exports = []
  const variants = {}
  const slots = new Set()
  const [main, ...parts] = ["", ".client", ".shared"]
    .map((part) => join(componentsDir, `${slug}${part}.tsx`))
    .filter((file) => existsSync(file))
    .map(parse)
  const visit = (sf) => (n) => {
    if (
      sf === main &&
      ts.isExportDeclaration(n) &&
      n.exportClause &&
      ts.isNamedExports(n.exportClause)
    ) {
      exports.push(...n.exportClause.elements.map((e) => e.name.text))
    }
    if (
      ts.isCallExpression(n) &&
      ts.isIdentifier(n.expression) &&
      n.expression.text === "cva"
    ) {
      const name = ts.isVariableDeclaration(n.parent)
        ? n.parent.name.getText()
        : "cva"
      const groups = prop(n.arguments[1], "variants")
      const defaults = prop(n.arguments[1], "defaultVariants")
      if (groups && ts.isObjectLiteralExpression(groups)) {
        variants[name] = groups.properties
          .filter(ts.isPropertyAssignment)
          .map((g) => ({
            name: propName(g),
            options: ts.isObjectLiteralExpression(g.initializer)
              ? g.initializer.properties.map(propName).filter(Boolean)
              : [],
            default: text(prop(defaults, propName(g))),
          }))
      }
    }
    if (
      ts.isJsxAttribute(n) &&
      n.name.getText() === "data-slot" &&
      n.initializer
    ) {
      const v = text(n.initializer)
      if (v) slots.add(v)
    }
  }
  for (const sf of [main, ...parts]) walk(sf, visit(sf))
  // The menus take their parts from lib/menu-parts, which puts the menu's own
  // name in front of each part's slot.
  const menu = main.text.match(/createMenuParts\("([\w-]+)"/)?.[1]
  if (menu) {
    const shared = readFileSync(
      join(root, "packages/ui/src/lib/menu-parts.tsx"),
      "utf8"
    )
    for (const [, part] of shared.matchAll(
      /data-slot=\{`\$\{slot\}-([\w-]+)`\}/g
    ))
      slots.add(`${menu}-${part}`)
  }
  return { exports, variants, slots: [...slots] }
}

function readStory(file) {
  const sf = parse(file)
  let title, description, upstream
  const stories = []
  const examples = []
  walk(sf, (n) => {
    if (ts.isVariableDeclaration(n) && n.name.getText() === "meta") {
      const obj =
        ts.isSatisfiesExpression(n.initializer) ||
        ts.isAsExpression(n.initializer)
          ? n.initializer.expression
          : n.initializer
      title = text(prop(obj, "title"))
      description = text(
        prop(
          prop(prop(prop(obj, "parameters"), "docs"), "description"),
          "component"
        )
      )
    }
    if (
      ts.isVariableStatement(n) &&
      n.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      stories.push(
        ...n.declarationList.declarations.map((d) => d.name.getText())
      )
      for (const d of n.declarationList.declarations) {
        const obj =
          d.initializer && ts.isSatisfiesExpression(d.initializer)
            ? d.initializer.expression
            : d.initializer
        const render = prop(obj, "render")
        if (render && ts.isArrowFunction(render) && !ts.isBlock(render.body)) {
          let body = render.body
          while (ts.isParenthesizedExpression(body)) body = body.expression
          if (
            ts.isJsxElement(body) ||
            ts.isJsxSelfClosingElement(body) ||
            ts.isJsxFragment(body)
          ) {
            examples.push(
              dedent(
                body.getText(),
                body.getStart() - sf.text.lastIndexOf("\n", body.getStart()) - 1
              )
            )
          }
        }
      }
    }
  })
  upstream = sf.text.match(
    /https:\/\/ui\.shadcn\.com\/docs\/components\/[\w/-]+/
  )?.[0]
  return { title, description, upstream, stories, examples }
}

const storyId = (title, name = "docs") =>
  `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}--${name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}`

const storyFiles = new Set(readdirSync(storiesDir))
const entries = readdirSync(componentsDir)
  .filter((f) => f.endsWith(".tsx") && !/\.(client|shared)\./.test(f))
  .sort()
  .map((f) => {
    const slug = f.replace(/\.tsx$/, "")
    const story = storyFiles.has(`${slug}.stories.tsx`)
      ? readStory(join(storiesDir, `${slug}.stories.tsx`))
      : {}
    return { slug, ...readComponent(slug), ...story }
  })

const site = "https://glaze.amitkap.com"

// The example for a component: its shortest story that renders it directly.
function example(c) {
  const uses = (code) => c.exports.some((name) => code.includes(`<${name}`))
  return c.examples
    ?.filter((code) => uses(code) && code.split("\n").length <= 40)
    .sort((a, b) => a.length - b.length)[0]
}

if (full) {
  const lines = [
    `# Glaze (${pkg}): full component reference`,
    "",
    "> Every Glaze component: what it is for, how to import it, its variants, its parts and a short example. The short index is " +
      site +
      "/llms.txt.",
    "",
    "Install with `npx @amit-kap/glaze init`. Components carry no visual values: every colour, radius, size, type, shadow and motion value is a CSS token, set by the theme on `data-theme`.",
    "",
  ]
  for (const c of entries) {
    const name = c.title?.split("/").pop() ?? c.slug
    lines.push(`## ${name}`, "")
    if (c.description) lines.push(c.description, "")
    lines.push(
      "```tsx",
      `import { ${c.exports.join(", ")} } from "${pkg}/components/${c.slug}"`,
      "```",
      ""
    )
    for (const [fn, groups] of Object.entries(c.variants)) {
      lines.push(`Variants (\`${fn}\`):`, "")
      for (const g of groups) {
        lines.push(
          `- \`${g.name}\`: ${g.options.map((o) => `\`${o}\``).join(", ")}${g.default ? ` (default \`${g.default}\`)` : ""}`
        )
      }
      lines.push("")
    }
    if (c.slots.length)
      lines.push(
        "Parts, by `data-slot`: " +
          c.slots.map((s) => `\`${s}\``).join(", ") +
          ".",
        ""
      )
    const code = example(c)
    if (code) lines.push("Example:", "", "```tsx", code, "```", "")
    lines.push(`Live: ${site}/showcase/#/${c.slug}`, "")
  }
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, lines.join("\n"))
  console.log(`Wrote ${full}: ${entries.length} components`)
  process.exit(0)
}

rmSync(outDir, { recursive: true, force: true })
mkdirSync(join(outDir, "llms"), { recursive: true })

for (const c of entries) {
  const name = c.title?.split("/").pop() ?? c.slug
  const lines = [`# ${name}`, ""]
  if (c.description) lines.push(c.description, "")
  lines.push(
    "```tsx",
    `import { ${c.exports.join(", ")} } from "${pkg}/components/${c.slug}"`,
    "```",
    ""
  )
  for (const [fn, groups] of Object.entries(c.variants)) {
    lines.push(`## Variants (\`${fn}\`)`, "")
    for (const g of groups) {
      lines.push(
        `- \`${g.name}\`: ${g.options.map((o) => `\`${o}\``).join(", ")}${g.default ? ` (default \`${g.default}\`)` : ""}`
      )
    }
    lines.push("")
  }
  if (c.slots.length) {
    lines.push(
      "## Parts",
      "",
      "Style or select parts by `data-slot`: " +
        c.slots.map((s) => `\`${s}\``).join(", ") +
        ".",
      ""
    )
  }
  if (c.title) {
    lines.push("## Examples", "")
    lines.push(
      ...c.stories.map(
        (s) => `- [${s}](../?path=/story/${storyId(c.title, s)})`
      ),
      ""
    )
  }
  if (c.upstream) lines.push(`Upstream reference: ${c.upstream}`, "")
  writeFileSync(join(outDir, "llms", `${c.slug}.md`), lines.join("\n"))
}

const index = [
  `# Glaze (${pkg})`,
  "",
  "> A themeable React component library: shadcn/ui components on Base UI, styled with Tailwind CSS v4 through a token contract (themes set inputs; components use system utilities such as text-body, rounded-control, shadow-floating).",
  "",
  `Install \`${pkg}\`, import \`${pkg}/globals.css\` and a theme from \`${pkg}/themes/<name>.css\`, then set \`data-theme\` on the root.`,
  "",
  "## Components",
  "",
  ...entries.map((c) => {
    const name = c.title?.split("/").pop() ?? c.slug
    const summary = c.description?.split(/(?<=\.)\s/)[0]
    return `- [${name}](llms/${c.slug}.md)${summary ? `: ${summary}` : ""}`
  }),
  "",
]
writeFileSync(join(outDir, "llms.txt"), index.join("\n"))
console.log(`Wrote llms.txt and ${entries.length} component files to ${outDir}`)
