import { flushSync } from "react-dom"

import type { Flavour } from "./flavours"

/*
 * The page's flavour, and the wipe that changes it. A Glaze theme is one
 * attribute on <html>, so picking one re-themes the whole page under the top bar.
 */

export type FlavourState = {
  flavour: Flavour
  radius: number
}

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

// The wipe: how long it runs, its curve, and how long each element's
// corners take to morph once the curtain reaches it. All of it fits inside
// the wipe.
const WIPE = 1000

const WIPE_CURVE = [0.65, 0, 0.35, 1] as const
const MORPH = 300

/** When the curtain's edge reaches `progress` (0 top, 1 bottom), in ms. */
function curtainAt(progress: number) {
  const [x1, y1, x2, y2] = WIPE_CURVE
  const bezier = (a: number, b: number, s: number) =>
    3 * a * s * (1 - s) ** 2 + 3 * b * s ** 2 * (1 - s) + s ** 3
  let lo = 0
  let hi = 1
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2
    if (bezier(y1, y2, mid) < progress) lo = mid
    else hi = mid
  }
  return bezier(x1, x2, lo) * WIPE
}

/**
 * Times each visible rounded element's corner morph to start as the curtain
 * reaches it (`--wipe-at`, read in app.css), ending before the wipe does.
 */
function timeMorphs() {
  const timed: HTMLElement[] = []
  for (const element of document.querySelectorAll<HTMLElement>("body *")) {
    const { top, bottom } = element.getBoundingClientRect()
    if (bottom < 0 || top > innerHeight) continue
    if (getComputedStyle(element).borderTopLeftRadius === "0px") continue
    const at = curtainAt(Math.max(0, top) / innerHeight)
    const start = Math.min(Math.max(0, at - MORPH / 3), WIPE - MORPH)
    element.style.setProperty("--wipe-at", `${Math.round(start)}ms`)
    timed.push(element)
  }
  return () =>
    timed.forEach((element) => element.style.removeProperty("--wipe-at"))
}

/**
 * Runs a theme change as a view transition: the new theme wipes down over the
 * old one from the top, like a curtain, and each element's corners morph as
 * the curtain passes it. `.theme-transition` (app.css) sets that up and stays
 * on until every element has finished. Falls back to an instant change.
 */
export function wipeTheme(change: () => void) {
  if (!document.startViewTransition || reducedMotion()) return change()
  const root = document.documentElement
  const untime = timeMorphs()
  root.classList.add("theme-transition")
  const transition = document.startViewTransition(() => flushSync(change))
  transition.ready
    .then(() => {
      root.animate(
        { clipPath: ["inset(0 0 100% 0)", "inset(0)"] },
        {
          duration: WIPE,
          easing: `cubic-bezier(${WIPE_CURVE.join(", ")})`,
          pseudoElement: "::view-transition-new(root)",
        }
      )
    })
    .catch(() => {})
  transition.finished
    .then(() =>
      Promise.allSettled(
        document
          .getAnimations()
          .filter((animation) => animation instanceof CSSTransition)
          .map((animation) => animation.finished)
      )
    )
    .finally(() => {
      root.classList.remove("theme-transition")
      untime()
    })
}
