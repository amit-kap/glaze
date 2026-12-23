// Loads a page's playground spec when the page is opened.

import { tracked } from "../tracked"
import type { Spec } from "./types"

const modules = import.meta.glob<{ default: Spec }>("./specs/*.tsx")

const pathOf = (id: string) => `./specs/${id}.tsx`

export const hasPlayground = (id: string) => pathOf(id) in modules

const cache = new Map<string, Promise<Spec>>()

/** Only for a page that `hasPlayground`. */
export function loadPlayground(id: string) {
  let pending = cache.get(id)
  if (!pending) {
    pending = tracked(modules[pathOf(id)]().then((module) => module.default))
    cache.set(id, pending)
  }
  return pending
}
