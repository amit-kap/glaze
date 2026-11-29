/**
 * A menu's `finalFocus`: return focus to the trigger only when nothing else
 * took it while the menu was closing. A menu returns focus when its exit
 * transition ends, tens of milliseconds after it closed; if another menu was
 * opened in that time, taking focus back would close that one at once.
 */
export function returnMenuFocus() {
    if (typeof document === "undefined")
        return true;
    // Another popup opened meanwhile: its trigger carries data-popup-open.
    if (document.querySelector("[data-popup-open]"))
        return false;
    const active = document.activeElement;
    return (!active ||
        active === document.body ||
        active.closest('[data-slot$="menu-content"]') !== null);
}
