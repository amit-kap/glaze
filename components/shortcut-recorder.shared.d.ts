/** One key press, as the recorder reports it. A plain object, safe to store. */
type ShortcutStroke = {
    /** `KeyboardEvent.code`: the physical key, the same in every layout. */
    code: string;
    /** `KeyboardEvent.key`: what the key types in the user's layout. */
    key: string;
    metaKey: boolean;
    ctrlKey: boolean;
    altKey: boolean;
    shiftKey: boolean;
};
/**
 * The chips of a stroke, one per key, with the modifier names of the platform:
 * `⌃ ⌥ ⇧ ⌘` on Apple devices, `Ctrl Alt Shift Meta` elsewhere. Without a
 * platform it reads the browser's, so on a server it gives the second.
 */
declare function shortcutKeys(stroke: ShortcutStroke, platform?: "mac" | "other"): string[];
export type { ShortcutStroke };
export { shortcutKeys };
