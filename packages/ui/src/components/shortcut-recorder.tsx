// Re-exports only, and not a client file: a server component can call the
// helpers, which it could not through one.

export type { ShortcutRecorderProps } from "@amit-kap/glaze/components/shortcut-recorder.client"
export { ShortcutRecorder } from "@amit-kap/glaze/components/shortcut-recorder.client"
export type { ShortcutStroke } from "@amit-kap/glaze/components/shortcut-recorder.shared"
export { shortcutKeys } from "@amit-kap/glaze/components/shortcut-recorder.shared"
