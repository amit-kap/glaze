/**
 * True once `active` has held for `--delay-loading`. Render a loading mark
 * only while it is true, and a quick action never adds one to the page: there
 * is nothing to see, to announce or to click.
 */
export declare function useLoadingDelay(active?: boolean): boolean;
