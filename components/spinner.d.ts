type SpinnerProps = React.ComponentProps<"svg"> & {
    /** The spinner's accessible name. Defaults to "Loading". */
    label?: string;
    /**
     * Wait `--delay-loading` before the spinner appears, so a quick action
     * never flashes one. Off by default: the spinner shows at once.
     */
    delayed?: boolean;
};
declare function Spinner({ className, label, delayed, ...props }: SpinnerProps): import("react").JSX.Element;
export type { SpinnerProps };
export { Spinner };
