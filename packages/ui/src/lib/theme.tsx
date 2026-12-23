// The theme entry. No "use client" here, so themeScript and themeScriptHash stay
// plain functions that a server component can call; the client parts carry the
// directive in theme-provider.

export {
  resolveToken,
  ThemeProvider,
  useTheme,
  type Density,
  type Mode,
  type ThemeProviderProps,
} from "@amit-kap/glaze/lib/theme-provider"
export { themeScript, themeScriptHash } from "@amit-kap/glaze/lib/theme-script"
