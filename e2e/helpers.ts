import { existsSync, readdirSync } from "node:fs"
import { resolve } from "node:path"
import { expect, type Page } from "@playwright/test"

const specs = resolve(process.cwd(), "apps/showcase/src/playground/specs")

/** Every page with a playground, the foundation pages among them. */
export const playgroundPages = readdirSync(specs)
  .map((file) => file.replace(".tsx", ""))
  .sort()

/** The route of a component's stories. A page with a playground has them at
    `#/<id>/stories`, on the dev server only (apps/showcase/src/app.tsx). */
export const storiesRoute = (id: string) =>
  existsSync(resolve(specs, `${id}.tsx`)) ? `${id}/stories` : id

/** Collect uncaught errors and console errors; assert none at the end. */
export function trackErrors(page: Page) {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() !== "error") return
    const text = message.text()
    // Font/CDN requests can fail offline; they aren't app errors.
    if (/Failed to load resource|net::ERR_/.test(text)) return
    errors.push(text)
  })
  return {
    errors,
    expectNone: () => expect(errors, errors.join("\n")).toEqual([]),
  }
}
