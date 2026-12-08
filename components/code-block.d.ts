import * as React from "react";
type CodeBlockProps = Omit<React.ComponentProps<"div">, "children"> & {
    /** The text, shown and copied exactly as written. */
    children: string;
    /** Shows the copy button. On by default. */
    copyable?: boolean;
    /** Names the copy button, e.g. "Copy the setup command". Default "Copy". */
    copyLabel?: string;
    /** Wraps long lines instead of scrolling sideways. */
    wrap?: boolean;
    /** Copies the text in place of `navigator.clipboard`, e.g. through an app's own bridge. */
    copy?: (text: string) => Promise<void> | void;
    /** Called after the text is copied. */
    onCopy?: () => void;
    /** Called when the copy is refused, with the reason. */
    onCopyError?: (error: unknown) => void;
};
/**
 * Text to be copied as written: mono type on a muted surface, scrolling
 * sideways inside its own box (it never widens its container), with a copy
 * button.
 */
declare function CodeBlock({ className, children, copyable, copyLabel, wrap, copy: copyText, onCopy, onCopyError, ...props }: CodeBlockProps): React.JSX.Element;
export type { CodeBlockProps };
export { CodeBlock };
