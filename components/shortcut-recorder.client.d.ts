import * as React from "react";
import { Button } from "./button.js";
import { type ShortcutStroke } from "./shortcut-recorder.shared.js";
type ShortcutRecorderProps = Omit<React.ComponentProps<typeof Button>, "children" | "aria-label"> & {
    /** What the shortcut is for, such as "Duplicate". Names the button. */
    label: string;
    /** The chips to show, one per string. None shows `emptyText`. */
    keys: readonly string[];
    /**
     * Whether the next key press is the new shortcut. It listens while the button
     * has focus, which it takes when this turns true.
     */
    recording: boolean;
    /** A click asks to start or stop; Esc and leaving the button ask to stop. */
    onRecordingChange: (recording: boolean) => void;
    /** A press that is not Esc, Backspace alone or a modifier alone. */
    onStroke: (stroke: ShortcutStroke) => void;
    /** Backspace alone: the user wants no shortcut. */
    onClear: () => void;
    /** Modifiers pressed and let go with no key: not a shortcut. */
    onModifierOnly?: (stroke: ShortcutStroke) => void;
    /** Shown while recording. */
    prompt?: string;
    /** Shown when there is no shortcut. */
    emptyText?: string;
    /** Read out when recording starts. */
    recordingHint?: string;
};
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
declare function ShortcutRecorder({ label, keys, recording, onRecordingChange, onStroke, onClear, onModifierOnly, prompt, emptyText, recordingHint, variant, disabled, className, onClick, onBlur, ref, "aria-describedby": describedBy, ...props }: ShortcutRecorderProps): React.JSX.Element;
export type { ShortcutRecorderProps };
export { ShortcutRecorder };
