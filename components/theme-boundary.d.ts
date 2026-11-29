import * as React from "react";
type CustomPropertyNames = {
    /** Custom properties declared in a style rule. The boundary resets these. */
    declared: string[];
    /** Custom properties registered with `@property`. These keep their initial value. */
    registered: string[];
};
/** Every custom property the document's stylesheets declare or register. Never a hand-kept list. */
declare function themeBoundaryVariables(doc?: Document): CustomPropertyNames;
/**
 * Writes the reset rule for the document. Cheap to call again: it rebuilds only when the
 * document's stylesheets changed, for example after a lazy chunk added one.
 *
 * The rule sits in the `base` layer, below Tailwind's utilities, so layout classes passed
 * to the boundary still apply on top of `all: initial`.
 */
declare function syncThemeBoundary(doc?: Document): void;
declare function ThemeBoundary({ className, ...props }: React.ComponentProps<"div">): React.JSX.Element;
export { syncThemeBoundary, ThemeBoundary, themeBoundaryVariables };
