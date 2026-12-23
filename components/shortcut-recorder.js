// Re-exports only, and not a client file: a server component can call the
// helpers, which it could not through one.
export { ShortcutRecorder } from "./shortcut-recorder.client.js";
export { shortcutKeys } from "./shortcut-recorder.shared.js";
