import * as React from "react";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
type ScrollAreaOrientation = "vertical" | "horizontal" | "both";
declare function ScrollArea({ className, children, orientation, ...props }: ScrollAreaPrimitive.Root.Props & {
    orientation?: ScrollAreaOrientation;
}): React.JSX.Element;
declare function ScrollBar({ orientation, ...props }: ScrollAreaPrimitive.Scrollbar.Props): React.JSX.Element | null;
export { ScrollArea, ScrollBar };
