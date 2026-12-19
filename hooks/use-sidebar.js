"use client";
import * as React from "react";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
/**
 * Remembers the sidebar's open state in a cookie. `false` turns it off.
 * Returns the writer to call when the state changes.
 */
export function useSidebarCookie(name) {
    return React.useCallback((open) => {
        if (!name)
            return;
        document.cookie = `${name}=${open}; path=/; max-age=${COOKIE_MAX_AGE}`;
    }, [name]);
}
/**
 * Toggles the sidebar with Cmd/Ctrl + `key`. `false` turns the shortcut off.
 */
export function useSidebarShortcut(key, toggle) {
    React.useEffect(() => {
        if (!key)
            return;
        const onKeyDown = (event) => {
            if ((event.metaKey || event.ctrlKey) &&
                event.key.toLowerCase() === key.toLowerCase()) {
                event.preventDefault();
                toggle();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [key, toggle]);
}
