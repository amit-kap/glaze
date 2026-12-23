// Keys whose chip is not what `key` or `code` says: [macOS, elsewhere].
const KEY_NAMES = {
    Enter: ["↩", "Enter"],
    NumpadEnter: ["Num ↩", "Num Enter"],
    Tab: ["⇥", "Tab"],
    Backspace: ["⌫", "Backspace"],
    Delete: ["⌦", "Delete"],
    Escape: ["Esc", "Esc"],
    Space: ["Space", "Space"],
    ArrowLeft: ["←", "Left"],
    ArrowRight: ["→", "Right"],
    ArrowUp: ["↑", "Up"],
    ArrowDown: ["↓", "Down"],
    Minus: ["-", "-"],
    Equal: ["=", "="],
    BracketLeft: ["[", "["],
    BracketRight: ["]", "]"],
    Backslash: ["\\", "\\"],
    Semicolon: [";", ";"],
    Quote: ["'", "'"],
    Comma: [",", ","],
    Period: [".", "."],
    Slash: ["/", "/"],
    Backquote: ["`", "`"],
};
/**
 * The chips of a stroke, one per key, with the modifier names of the platform:
 * `⌃ ⌥ ⇧ ⌘` on Apple devices, `Ctrl Alt Shift Meta` elsewhere. Without a
 * platform it reads the browser's, so on a server it gives the second.
 */
function shortcutKeys(stroke, platform = typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad|iPod/.test(navigator.platform)
    ? "mac"
    : "other") {
    const at = platform === "mac" ? 0 : 1;
    const { code, key } = stroke;
    const letter = /^Key([A-Z])$/.exec(code)?.[1];
    const digit = /^(?:Digit|Numpad)(\d)$/.exec(code)?.[1];
    let name = KEY_NAMES[code]?.[at];
    // A Latin layout's own letter (A on AZERTY's KeyQ); the physical one for
    // other scripts and for what Option turns a letter into.
    if (letter)
        name = /^[a-z]$/i.test(key) ? key.toUpperCase() : letter;
    if (digit)
        name = code.startsWith("Numpad") ? `Num ${digit}` : digit;
    name ??= key.length === 1 ? key.toUpperCase() : key || code;
    const modifiers = [
        stroke.ctrlKey && ["⌃", "Ctrl"],
        stroke.altKey && ["⌥", "Alt"],
        stroke.shiftKey && ["⇧", "Shift"],
        stroke.metaKey && ["⌘", "Meta"],
    ];
    return [...modifiers.flatMap((names) => (names ? [names[at]] : [])), name];
}
export { shortcutKeys };
