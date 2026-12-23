import { createCn } from "cn/config";
// Teach class merging the Glaze system utilities, so `text-body` is read as a
// font size (not a colour) and `rounded-control` conflicts with other radii.
export const cn = createCn({
    extend: {
        theme: {
            text: ["micro", "caption", "body", "title", "heading", "display"],
            radius: ["item-sm", "item", "control", "floating", "container", "pill"],
            shadow: ["raised", "floating", "modal"],
            ease: ["linear", "standard", "emphasized", "exit", "enter", "spring"],
            spacing: [
                "control-xs",
                "control-md",
                "control-lg",
                "row-md",
                "row-sm",
                "row-lg",
            ],
            "font-weight": ["strong"],
        },
        // row-fit sets the block padding, so a caller's py-* or p-* replaces it.
        // bg-checker is an image, so it stays beside a bg-* colour.
        classGroups: { py: ["row-fit"], "bg-image": ["bg-checker"] },
    },
});
