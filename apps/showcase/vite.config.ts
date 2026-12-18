import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// The top bar names the version of the library this page shows.
const { version } = JSON.parse(
  readFileSync(
    resolve(import.meta.dirname, "../../packages/ui/package.json"),
    "utf8"
  )
) as { version: string }

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          // What nearly every component uses, in one file instead of a hundred
          // small ones.
          groups: [
            {
              name: "base",
              test: /node_modules\/(@base-ui|@floating-ui|react|react-dom|scheduler|lucide-react|tailwind-merge|clsx|class-variance-authority)\//,
            },
          ],
        },
      },
    },
  },
  define: { __VERSION__: JSON.stringify(version) },
  // PORT lets a launcher pick a free port; 5180 otherwise.
  server: { port: Number(process.env.PORT) || 5180 },
})
