import { hasPlayground, loadPlayground } from "./playground/registry"
import { loadComponent } from "./variants/registry"
import { findPage } from "./variants/sections"

/** Loads what the address's page shows, so its first draw has no placeholder. */
export function preload(hash: string) {
  const [id] = hash.replace(/^#\/?/, "").split("?")[0].split("/")
  const pending: Promise<unknown>[] = []
  if (findPage(id)) pending.push(loadComponent(id))
  // Colors and Typography have a playground too, without being components.
  if (hasPlayground(id)) pending.push(loadPlayground(id))
  // A load that fails is reported on the page, by its error boundary.
  return Promise.allSettled(pending)
}
