import { readFileSync, readdirSync } from "node:fs"
import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// The showcase has one page per Storybook story file. The home page lists
// them by name and links to each page, so it reads the same folder.
const stories = resolve(import.meta.dirname, "../storybook/src/stories")
const components = readdirSync(stories)
  .filter((file) => file.endsWith(".stories.tsx"))
  .map((file) => file.replace(/\.stories\.tsx$/, ""))
  .sort()

// The hero names the release the page describes.
const { version } = JSON.parse(
  readFileSync(
    resolve(import.meta.dirname, "../../packages/ui/package.json"),
    "utf8"
  )
) as { version: string }

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  define: {
    __COMPONENTS__: JSON.stringify(components),
    __VERSION__: JSON.stringify(version),
  },
  build: isSsrBuild
    ? // The pre-render bundle (scripts/prerender.mjs) takes its entry from
      // --ssr and is thrown away after use.
      {}
    : {
        rollupOptions: {
          // The home page is v2; v1 (the previous home page) stays for reference.
          input: {
            main: resolve(import.meta.dirname, "index.html"),
            v1: resolve(import.meta.dirname, "v1.html"),
          },
        },
      },
  resolve: {
    alias: {
      // The live preview renders the showcase's demos.
      "@showcase": resolve(import.meta.dirname, "../showcase/src"),
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
}))
