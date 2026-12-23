import type { ThemeProviderProps } from "./theme-provider.js";
export declare const darkQuery = "(prefers-color-scheme: dark)";
/**
 * Inline script for <head> that applies the saved switches before the page
 * paints, so a dark or themed page doesn't flash the default first.
 * Pass the same defaults and storageKey as the ThemeProvider.
 */
export declare function themeScript({ defaultTheme, defaultMode, defaultDensity, storageKey, }?: Omit<ThemeProviderProps, "children">): string;
/**
 * The `script-src` source for `themeScript(options)`, e.g. `'sha256-…'`, so
 * a page with a strict Content Security Policy can allow the inline script
 * without `'unsafe-inline'`. Pass the same options as to `themeScript`.
 * Async because it uses Web Crypto (browsers, Node 20+).
 */
export declare function themeScriptHash(options?: Omit<ThemeProviderProps, "children">): Promise<string>;
