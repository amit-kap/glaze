import { existsSync, readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

// https://vite.dev/config/
// The deployed site is built against the published package (see
// scripts/studio-build.mjs). Locally, Studio uses packages/ui from source, so a
// component edit shows at once.
const published = process.env.GLAZE_PACKAGE_DIR

// The published package's exports map, as aliases: its files sit outside the
// workspace link, so each export is pointed at its file.
const publishedAliases = published
  ? [
      {
        find: /^@amit-kap\/glaze\/(globals|tokens)\.css/,
        replacement: `${published}/styles/$1.css`,
      },
      {
        find: /^@amit-kap\/glaze\/themes\//,
        replacement: `${published}/styles/themes/`,
      },
      {
        find: /^@amit-kap\/glaze\/theme$/,
        replacement: `${published}/lib/theme.js`,
      },
      { find: /^@amit-kap\/glaze\//, replacement: `${published}/` },
    ]
  : []

// Components in packages/ui that the published package does not have yet.
// The Components screen shares the showcase's tiles, which may already show
// them; against the published package each resolves to an empty stand-in and
// its tile is hidden, so the deployed Studio shows only released components.
const source = resolve(import.meta.dirname, "../../packages/ui/src/components")
const unreleased = published
  ? readdirSync(source)
      .filter((file) => file.endsWith(".tsx"))
      .map((file) => file.replace(/\.tsx$/, ""))
      .filter((name) => !existsSync(`${published}/components/${name}.js`))
  : []
// Styles that are classes, not components: a release without the file has no
// such class, so its tile is hidden too.
if (published && !existsSync(`${published}/styles/typeset.css`))
  unreleased.push("typeset")

function unreleasedComponents(): Plugin {
  const prefix = "\0glaze-unreleased:"
  return {
    name: "glaze-unreleased-components",
    resolveId(id) {
      const name = id.match(/\/components\/([\w-]+?)(?:\.js)?$/)?.[1]
      if (
        published &&
        id.startsWith(published) &&
        name &&
        unreleased.includes(name)
      )
        return prefix + name
    },
    load(id) {
      if (!id.startsWith(prefix)) return
      const file = `${source}/${id.slice(prefix.length)}.tsx`
      const code = readFileSync(file, "utf8")
      // The names the component file exports, types left out.
      const names = new Set<string>()
      for (const [, list] of code.matchAll(/^export \{([^}]*)\}/gm))
        for (const part of list.split(","))
          if (part.trim())
            names.add(
              part
                .trim()
                .split(/\s+as\s+/)
                .pop()!
            )
      for (const [, name] of code.matchAll(
        /^export (?:function|const) (\w+)/gm
      ))
        names.add(name)
      return [
        "const Unreleased = () => null",
        ...[...names].map((name) => `export { Unreleased as ${name} }`),
      ].join("\n")
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), unreleasedComponents()],
  // The version shown in the top bar; null in local development.
  define: {
    __GLAZE_VERSION__: JSON.stringify(process.env.GLAZE_VERSION ?? null),
    __GLAZE_UNRELEASED__: JSON.stringify(unreleased),
  },
  resolve: {
    alias: [
      ...publishedAliases,
      {
        find: "@showcase",
        replacement: resolve(import.meta.dirname, "../showcase/src"),
      },
      { find: "@", replacement: resolve(import.meta.dirname, "./src") },
    ],
  },
  // PORT lets a launcher pick a free port; 5186 otherwise.
  server: { port: Number(process.env.PORT) || 5186 },
})
