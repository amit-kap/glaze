/**
 * Calls onChange when `dir` changes on the element or anything above it (a
 * shadow host included). A change of direction moves rows without resizing
 * them, so a ResizeObserver never hears of it, and whatever was measured from
 * a row has to be measured again. Returns the cleanup.
 */
export declare function observeDirection(element: Element, onChange: () => void): () => void;
