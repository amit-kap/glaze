"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from "./utils.js";
import * as React from "react";
/*
 * The hover action of a value field: the caller's small icon button, inside the field's
 * frame. Its room is always kept, so nothing moves when it shows. It shows while the field
 * is hovered or has keyboard focus, while it is focused itself or has a popup open, and
 * always where there is no hover. Hidden, it takes no pointer, so a tap cannot land on it
 * unseen, but it stays in the tab order. The field is the `group/hover-action`.
 */
/** Whether a node draws anything, so `changed && <Button />` leaves no empty room. */
function hasHoverAction(action) {
    return action != null && typeof action !== "boolean" && action !== "";
}
// The button is sized here, over its own size classes, so it fits the smallest field.
const slotClass = "pointer-events-none flex size-5 shrink-0 items-center justify-center text-muted-foreground opacity-0 transition-opacity duration-(--duration-fade-fast) ease-standard *:size-full! focus-within:pointer-events-auto focus-within:opacity-100 has-[[aria-expanded=true]]:pointer-events-auto has-[[aria-expanded=true]]:opacity-100 has-[[data-popup-open]]:pointer-events-auto has-[[data-popup-open]]:opacity-100 group-hover/hover-action:pointer-events-auto group-hover/hover-action:opacity-100 group-has-focus-visible/hover-action:pointer-events-auto group-has-focus-visible/hover-action:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100";
// The extra-small field's icons are caption sized, like its chevron.
const slotXsClass = "*:text-caption!";
function HoverActionSlot({ className, xs, ...props }) {
    return (_jsx("span", { className: cn(slotClass, xs && slotXsClass, className), ...props }));
}
// A class's variants and its utility: the colons outside brackets part them.
const PARTS = /(?:[^:[\]]|\[(?:[^[\]]|\[[^\]]*\])*\])+/g;
// Variants that read the same on the wrapper as on the trigger. A state such as
// `hover:` or `data-*:` is the trigger's, and `[&_svg]:` is about its insides.
const PAGE_VARIANT = /^(?:(?:max-|min-)?(?:sm|md|lg|xl|2xl)|(?:max|min)-\[.*|@.*|rtl|ltr|dark|print)$/;
// The utilities that place a box in its parent.
const LAYOUT = /^-?(?:m[trblxyse]?-|w-|min-w-|max-w-|flex-(?:\d|auto|none|initial|\[|\()|grow|shrink|basis-|self-|justify-self-|place-self-|(?:col|row)-(?:span|start|end|auto)|order-|inset-|top-|bottom-|left-|right-|start-|end-|z-|(?:absolute|fixed|sticky|relative|hidden)!?$)/;
/** Splits a caller's classes into the layout ones and the rest. */
function splitLayout(className) {
    const layout = [];
    const look = [];
    for (const name of className.split(/\s+/).filter(Boolean)) {
        const variants = name.match(PARTS) ?? [];
        const utility = (variants.pop() ?? "").replace(/^!/, "");
        const places = LAYOUT.test(utility) &&
            variants.every((variant) => PAGE_VARIANT.test(variant));
        (places ? layout : look).push(name);
    }
    return { layout: layout.join(" "), look: look.join(" ") };
}
/** Where the room a wrapped trigger keeps for its action reports itself. */
const Room = React.createContext(null);
/** Goes in front of a trigger's chevron. Nothing without an action. */
function HoverActionRoom() {
    const context = React.useContext(Room);
    if (!context)
        return null;
    const { slot, attach } = context;
    return (_jsx("span", { ref: attach, "aria-hidden": "true", "data-slot": `${slot}-action-room`, className: "ms-auto h-px w-5 shrink-0" }));
}
/**
 * A select-like trigger is a button, which cannot hold a button. So the action lies over
 * room the trigger keeps for it, in a wrapper that exists only when there is an action.
 * The wrapper takes the caller's layout classes, and the trigger fills it.
 */
function HoverActionTrigger({ action, slot, xs, className, triggerRef, hoverClassName, children, }) {
    const wrapped = hasHoverAction(action);
    const trigger = React.useRef(null);
    const [gap, setGap] = React.useState(null);
    const actionSlot = React.useRef(null);
    const refocus = React.useRef(false);
    // An action that comes or goes adds or removes the wrapper, which draws the trigger
    // anew. A keyboard user on the trigger, or on the action that goes, stays on the field.
    const ref = React.useCallback((node) => {
        if (!node)
            return;
        trigger.current = node;
        if (refocus.current)
            node.focus();
        refocus.current = false;
        return () => {
            const active = node.ownerDocument.activeElement;
            refocus.current =
                active === node || !!actionSlot.current?.contains(active);
            trigger.current = null;
        };
    }, []);
    // `wrapped` is when the trigger is another element, so the caller's ref follows it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    React.useImperativeHandle(triggerRef, () => trigger.current, [wrapped]);
    // The action is placed where the trigger left its room, whatever its padding and size.
    // Measured from the end, so it holds when the direction changes.
    React.useLayoutEffect(() => {
        const button = trigger.current;
        const over = actionSlot.current;
        if (!button || !gap || !over)
            return;
        const place = () => {
            const wrapper = over.offsetParent;
            if (!wrapper)
                return;
            const end = getComputedStyle(over).direction === "rtl"
                ? gap.offsetLeft
                : wrapper.clientWidth - gap.offsetLeft - gap.offsetWidth;
            over.style.insetInlineEnd = `${end}px`;
        };
        place();
        const observer = new ResizeObserver(place);
        observer.observe(button);
        observer.observe(gap);
        return () => observer.disconnect();
    });
    const { layout, look } = wrapped
        ? splitLayout(className ?? "")
        : { layout: "", look: className ?? "" };
    const element = React.cloneElement(children, {
        ref,
        className: cn(children.props.className, wrapped && hoverClassName, look, wrapped && "w-auto min-w-0 grow"),
    });
    if (!wrapped)
        return element;
    return (_jsxs("div", { "data-slot": `${slot}-wrapper`, className: cn("group/hover-action relative flex h-fit w-fit", layout), children: [_jsx(Room, { value: { slot, attach: setGap }, children: element }), _jsx(HoverActionSlot, { ref: actionSlot, xs: xs, "data-slot": `${slot}-action`, 
                // Not shown until it is placed, or for a disabled field.
                className: "absolute top-1/2 -translate-y-1/2 group-has-[>:disabled]/hover-action:invisible [&:not([style])]:invisible", children: action })] }));
}
export { HoverActionRoom, HoverActionSlot, HoverActionTrigger, hasHoverAction, splitLayout, };
