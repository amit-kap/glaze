/**
 * Remembers the sidebar's open state in a cookie. `false` turns it off.
 * Returns the writer to call when the state changes.
 */
export declare function useSidebarCookie(name: string | false): (open: boolean) => void;
/**
 * Toggles the sidebar with Cmd/Ctrl + `key`. `false` turns the shortcut off.
 */
export declare function useSidebarShortcut(key: string | false, toggle: () => void): void;
