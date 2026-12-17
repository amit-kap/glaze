import * as React from "react";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
declare const insetSizes: {
    sm: {
        control: string;
        track: string;
        thumb: string;
        fillEnd: string;
        fillStart: string;
        dots: string;
    };
    default: {
        control: string;
        track: string;
        thumb: string;
        fillEnd: string;
        fillStart: string;
        dots: string;
    };
    lg: {
        control: string;
        track: string;
        thumb: string;
        fillEnd: string;
        fillStart: string;
        dots: string;
    };
};
type DefaultSliderProps = SliderPrimitive.Root.Props & {
    variant?: "default";
    size?: never;
    ticks?: never;
    showMinMax?: never;
};
type InsetSliderProps = Omit<SliderPrimitive.Root.Props, "orientation"> & {
    variant: "inset";
    orientation?: never;
    size?: keyof typeof insetSizes;
    /**
     * Draw a dot inside the track at every step the fill hasn't reached; the
     * dots under the fill and the thumb are hidden. Keep it to about 20 stops or
     * fewer.
     */
    ticks?: boolean;
    /** Show the current value before the track and the max after it. */
    showMinMax?: boolean;
};
type SliderProps = DefaultSliderProps | InsetSliderProps;
declare function Slider(props: SliderProps): React.JSX.Element;
export { Slider };
export type { SliderProps };
