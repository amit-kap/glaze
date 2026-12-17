import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
type ProgressProps = ProgressPrimitive.Root.Props & {
    /** `neutral` fills with the text colour, for a quiet reading such as usage. Default `primary`. */
    tone?: "primary" | "neutral";
    /** Draws a tick on the track at this value, such as a limit. Say what it means in a label or tooltip. */
    threshold?: number;
};
declare function Progress({ className, children, value, tone, threshold, ...props }: ProgressProps): import("react").JSX.Element;
declare function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props): import("react").JSX.Element;
declare function ProgressIndicator({ className, ...props }: ProgressPrimitive.Indicator.Props): import("react").JSX.Element;
declare function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props): import("react").JSX.Element;
declare function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props): import("react").JSX.Element;
export type { ProgressProps };
export { Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue, };
