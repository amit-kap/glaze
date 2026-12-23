import * as React from "react";
export type Mode = "light" | "dark" | "system";
export type Density = "comfortable" | "compact";
type Settings = {
    theme: string;
    mode: Mode;
    density: Density;
};
type ThemeContextValue = Settings & {
    /** The mode actually shown: "system" resolved to light or dark. */
    resolvedMode: "light" | "dark";
    setTheme: (theme: string) => void;
    setMode: (mode: Mode) => void;
    setDensity: (density: Density) => void;
};
export type ThemeProviderProps = {
    children: React.ReactNode;
    /** Theme name: "nova" (built in) or a `themes/<name>.css` you import. */
    defaultTheme?: string;
    defaultMode?: Mode;
    defaultDensity?: Density;
    /** localStorage key for the viewer's choice; `false` to not persist. */
    storageKey?: string | false;
};
export declare function ThemeProvider({ children, defaultTheme, defaultMode, defaultDensity, storageKey, }: ThemeProviderProps): React.JSX.Element;
export declare function useTheme(): ThemeContextValue;
/**
 * The colour the browser paints for a token in a mode, as `#RRGGBB`, or
 * `#RRGGBBAA` when it is translucent. `name` is with or without the dashes:
 * `"sunken"` or `"--sunken"`. The mode on screen is read as the page has it;
 * the other one as a `.light` or `.dark` part of the page paints it.
 *
 * Call it in a client component, not in a server component: a Next.js server
 * component that calls it throws. While a client component renders on the
 * server it gives `null`, and so does a token that is not set or is not a
 * colour. It reads the page as it is now, so call it in an effect, and again
 * after the theme or the mode changes.
 */
export declare function resolveToken(name: string, mode: "light" | "dark"): string | null;
export {};
