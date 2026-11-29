"use client"

/**
 * Base UI's CSP provider, so an app with a strict Content Security Policy
 * doesn't have to depend on Base UI itself. Some parts (the select popup)
 * add a <style> element; pass the page's nonce and wrap the app once:
 * `<CSPProvider nonce={nonce}>…</CSPProvider>`.
 */
export { CSPProvider } from "@base-ui/react/csp-provider"
export type { CSPProviderProps } from "@base-ui/react/csp-provider"
