/**
 * A menu's `finalFocus`: return focus to the trigger only when nothing else
 * took it while the menu was closing. A menu returns focus when its exit
 * transition ends, tens of milliseconds after it closed; if another menu was
 * opened in that time, taking focus back would close that one at once.
 */
export declare function returnMenuFocus(): boolean;
