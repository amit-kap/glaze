type SpinnerProps = React.ComponentProps<"svg"> & {
    /** The spinner's accessible name. Defaults to "Loading". */
    label?: string;
    /**
     * Wait `--delay-loading` before the spinner is added to the page, so a
     * quick action never flashes or announces one. Off by default: the spinner
     * shows at once.
     */
    delayed?: boolean;
};
declare function Spinner({ className, label, delayed, ...props }: SpinnerProps): import("react").JSX.Element | null;
export type { SpinnerProps };
export { Spinner };
