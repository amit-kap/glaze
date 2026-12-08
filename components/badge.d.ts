import { useRender } from "@base-ui/react/use-render";
import { type VariantProps } from "class-variance-authority";
declare const badgeVariants: (props?: ({
    size?: "default" | "sm" | null | undefined;
    variant?: "secondary" | "destructive" | "success" | "default" | "warning" | "link" | "status" | "outline" | "ghost" | "high" | "low" | "quiet" | "critical" | "medium" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
declare function Badge({ className, variant, size, render, children, ...props }: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
export { Badge, badgeVariants };
