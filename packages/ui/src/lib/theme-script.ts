// The no-flash script and its CSP hash. No "use client" here: a server component
// calls these, and it cannot call what a client file exports.

import type { ThemeProviderProps } from "@amit-kap/glaze/lib/theme-provider"

export const darkQuery = "(prefers-color-scheme: dark)"

/**
 * Inline script for <head> that applies the saved switches before the page
 * paints, so a dark or themed page doesn't flash the default first.
 * Pass the same defaults and storageKey as the ThemeProvider.
 */
export function themeScript({
  defaultTheme = "nova",
  defaultMode = "system",
  defaultDensity = "comfortable",
  storageKey = "glaze",
}: Omit<ThemeProviderProps, "children"> = {}) {
  const defaults = JSON.stringify({
    theme: defaultTheme,
    mode: defaultMode,
    density: defaultDensity,
  })
  const key = JSON.stringify(storageKey || "")
  return `(function(){try{var s=${defaults},k=${key};if(k){var v=JSON.parse(localStorage.getItem(k)||"{}");for(var p in v)s[p]=v[p]}var r=document.documentElement;r.setAttribute("data-theme",s.theme);var d=s.mode==="dark"||(s.mode==="system"&&matchMedia("${darkQuery}").matches);r.classList.toggle("dark",d);if(s.density==="compact")r.setAttribute("data-density","compact")}catch(e){}})()`
}

/**
 * The `script-src` source for `themeScript(options)`, e.g. `'sha256-…'`, so
 * a page with a strict Content Security Policy can allow the inline script
 * without `'unsafe-inline'`. Pass the same options as to `themeScript`.
 * Async because it uses Web Crypto (browsers, Node 20+).
 */
export async function themeScriptHash(
  options: Omit<ThemeProviderProps, "children"> = {}
): Promise<string> {
  const bytes = new TextEncoder().encode(themeScript(options))
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes)
  let binary = ""
  for (const byte of new Uint8Array(digest)) binary += String.fromCharCode(byte)
  return `'sha256-${btoa(binary)}'`
}
