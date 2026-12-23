import { hasPlayground, loadPlayground } from "./playground/registry"
import { routeOf } from "./playground/url"
import { loadComponent } from "./variants/registry"
import { findPage } from "./variants/sections"

// Loads what the address's page shows.
function preload(hash: string) {
  const [id] = routeOf(hash)
  const pending: Promise<unknown>[] = []
  if (findPage(id)) pending.push(loadComponent(id))
  // Colors and Typography have a playground too, without being components.
  if (hasPlayground(id)) pending.push(loadPlayground(id))
  // A load that fails is reported on the page, by its error boundary.
  return Promise.allSettled(pending)
}

/**
 * Settles when the address's page can be drawn with no placeholder. On a
 * connection slower than this it settles anyway, and the page draws with one.
 */
export function ready(hash: string) {
  const patience = new Promise((done) => setTimeout(done, 3000))
  return Promise.race([preload(hash), patience])
}
