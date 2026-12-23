"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import * as React from "react";
import { Button } from "./button.js";
import { Kbd, KbdGroup } from "./kbd.js";
import { cn } from "../lib/utils.js";
const MODIFIERS = new Set([
    "Shift",
    "Control",
    "Alt",
    "AltGraph",
    "Meta",
    "CapsLock",
    "Fn",
]);
// What a screen reader says for a symbol it would skip or misname.
const SPOKEN = {
    "⌘": "Command",
    "⌃": "Control",
    "⌥": "Option",
    "⇧": "Shift",
    "↩": "Return",
    "⇥": "Tab",
    "⌫": "Delete",
    "⌦": "Forward Delete",
    "←": "Left Arrow",
    "→": "Right Arrow",
    "↑": "Up Arrow",
    "↓": "Down Arrow",
};
const SYMBOL = new RegExp(`[${Object.keys(SPOKEN).join("")}]`, "g");
const speak = (keys) => keys
    .map((chip) => chip
    .replace(SYMBOL, (symbol) => ` ${SPOKEN[symbol]} `)
    .replace(/\s+/g, " ")
    .trim())
    .join(" ");
// One listener for every recorder, added when this module loads, so it runs
// before the listeners an app adds later, capture ones on window included.
// Each answers whether the event was its own.
const recorders = new Set();
// Keys whose press a recorder took and that are still held: their repeats and
// release stay hidden after recording ends, so the Enter just recorded does not
// press the button again.
const taken = new Set();
function swallow(event) {
    event.stopImmediatePropagation();
    event.preventDefault();
}
function capture(event) {
    for (const record of recorders)
        if (record(event))
            return;
    if (!taken.has(event.code))
        return;
    if (event.type === "keyup")
        taken.delete(event.code);
    // A fresh press: the release never arrived (macOS drops it under Command).
    else if (!event.repeat)
        return void taken.delete(event.code);
    swallow(event);
}
if (typeof window !== "undefined")
    for (const type of ["keydown", "keypress", "keyup"])
        window.addEventListener(type, capture, true);
const toStroke = ({ code, key, metaKey, ctrlKey, altKey, shiftKey, }) => ({
    code,
    key,
    metaKey,
    ctrlKey,
    altKey,
    shiftKey,
});
/**
 * A button that shows a shortcut as key chips and records a new one. It draws
 * and listens; the caller knows which strokes are allowed, stores them and ends
 * the recording, in `onStroke` and `onClear`. Leave `recording` true to refuse
 * a stroke and wait for another.
 *
 * While it records, with focus on it, no other listener in the window hears the
 * keyboard. The
 * browser and the system keep some shortcuts for themselves, which never reach
 * a page: closing or opening a tab or window, switching apps or tabs, and
 * system keys such as Command+Space, the Windows key or Ctrl+Alt+Delete.
 */
function ShortcutRecorder({ label, keys, recording, onRecordingChange, onStroke, onClear, onModifierOnly, prompt = "Press keys", emptyText = "None", recordingHint = "Press the new shortcut. Escape cancels, Backspace removes it.", variant = "outline", disabled, className, onClick, onBlur, ref, "aria-describedby": describedBy, ...props }) {
    const buttonRef = React.useRef(null);
    React.useImperativeHandle(ref, () => buttonRef.current);
    const valueId = React.useId();
    const active = recording && !disabled;
    const value = keys.length > 0 ? speak(keys) : emptyText;
    // The status stays silent until the first recording, not on page load.
    const [used, setUsed] = React.useState(false);
    if (active && !used)
        setUsed(true);
    // The listener is set once per recording and reads the latest callbacks.
    const latest = React.useRef({
        onRecordingChange,
        onStroke,
        onClear,
        onModifierOnly,
    });
    React.useLayoutEffect(() => {
        latest.current = {
            onRecordingChange,
            onStroke,
            onClear,
            onModifierOnly,
        };
    });
    // Started from elsewhere, it takes focus. Not on mount: a page that opens
    // with a recorder already recording keeps its focus and its keys.
    const wasActive = React.useRef(active);
    React.useLayoutEffect(() => {
        if (active && !wasActive.current)
            buttonRef.current?.focus();
        wasActive.current = active;
    }, [active]);
    React.useLayoutEffect(() => {
        if (!active)
            return;
        const button = buttonRef.current;
        // A modifier is down and no other key has followed it.
        let lone = false;
        const record = (event) => {
            // Only the focused recorder listens, so one left recording elsewhere
            // never holds the keyboard.
            const root = button.getRootNode();
            if (root.activeElement !== button)
                return false;
            // An input method owns these keys: hidden from others, left to work.
            if (event.isComposing || event.keyCode === 229) {
                lone = false;
                event.stopImmediatePropagation();
                return true;
            }
            swallow(event);
            const modifier = MODIFIERS.has(event.key);
            if (event.type === "keyup") {
                taken.delete(event.code);
                const held = event.metaKey || event.ctrlKey || event.altKey || event.shiftKey;
                if (!modifier || !lone || held)
                    return true;
                lone = false;
                latest.current.onModifierOnly?.(toStroke(event));
                return true;
            }
            if (event.type !== "keydown")
                return true;
            taken.add(event.code);
            if (event.repeat)
                return true;
            lone = modifier;
            if (modifier)
                return true;
            const bare = !(event.metaKey ||
                event.ctrlKey ||
                event.altKey ||
                event.shiftKey);
            if (bare && event.key === "Escape")
                latest.current.onRecordingChange(false);
            else if (bare && event.key === "Backspace")
                latest.current.onClear();
            else
                latest.current.onStroke(toStroke(event));
            return true;
        };
        // A modifier held for a click is not one pressed alone.
        const click = () => {
            lone = false;
        };
        recorders.add(record);
        window.addEventListener("pointerdown", click, true);
        return () => {
            recorders.delete(record);
            window.removeEventListener("pointerdown", click, true);
            // Removed while recording: tell the caller. Checked a tick later, as a
            // strict-mode remount runs this cleanup with the button still there.
            queueMicrotask(() => {
                if (!button.isConnected)
                    latest.current.onRecordingChange(false);
            });
        };
    }, [active]);
    return (_jsxs(_Fragment, { children: [_jsxs(Button, { "data-slot": "shortcut-recorder", "data-recording": active ? "" : undefined, variant: variant, disabled: disabled, className: cn("min-w-24 data-recording:border-ring data-recording:bg-muted dark:data-recording:border-ring dark:data-recording:bg-muted", className), ...props, ref: buttonRef, "aria-label": label, "aria-pressed": active, "aria-describedby": describedBy ? `${valueId} ${describedBy}` : valueId, onClick: (event) => {
                    onClick?.(event);
                    if (event.defaultPrevented)
                        return;
                    // Safari does not focus a clicked button.
                    event.currentTarget.focus();
                    onRecordingChange(!recording);
                }, onBlur: (event) => {
                    onBlur?.(event);
                    if (recording)
                        onRecordingChange(false);
                }, children: [active || keys.length === 0 ? (_jsx("span", { className: "font-normal text-muted-foreground", children: active ? prompt : emptyText })) : (_jsx(KbdGroup, { dir: "ltr", "aria-hidden": "true", children: keys.map((key, index) => (_jsx(Kbd, { children: key }, index))) })), _jsx("span", { id: valueId, hidden: true, children: value })] }), _jsx("span", { role: "status", className: "sr-only", children: active ? `${label}: ${recordingHint}` : used && `${label}: ${value}` })] }));
}
export { ShortcutRecorder };
