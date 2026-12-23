interface GradientEditorStop {
    /** Any CSS colour. */
    color: string;
    /** Where the stop sits, 0 to 100. */
    position: number;
}
interface GradientEditorValue {
    kind: "linear" | "radial" | "conic";
    /** Degrees. Used by linear and conic; kept but not shown for radial. */
    angle: number;
    /** At least two, kept sorted by position. */
    stops: GradientEditorStop[];
}
declare function stopList(stops: readonly GradientEditorStop[]): string;
/** The CSS for a gradient. */
declare function gradientCss(value: GradientEditorValue): string;
export type { GradientEditorStop, GradientEditorValue };
export { gradientCss, stopList };
