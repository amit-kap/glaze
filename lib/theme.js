// The theme entry. No "use client" here, so themeScript and themeScriptHash stay
// plain functions that a server component can call; the client parts carry the
// directive in theme-provider.
export { resolveToken, ThemeProvider, useTheme, } from "./theme-provider.js";
export { themeScript, themeScriptHash } from "./theme-script.js";
