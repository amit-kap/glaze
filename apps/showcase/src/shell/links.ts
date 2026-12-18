// On the built site the apps are sibling folders; in development each runs on
// its own dev server, on its default port.
const dev = import.meta.env.DEV

export const HOME_URL =
  import.meta.env.VITE_HOME_URL ?? (dev ? "http://localhost:5173/" : "../")

export const STUDIO_URL =
  import.meta.env.VITE_STUDIO_URL ??
  (dev ? "http://localhost:5186/" : "../studio/")

export const GITHUB_URL = "https://github.com/amit-kap/glaze"
