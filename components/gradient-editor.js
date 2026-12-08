"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "./select.js";
import { cn } from "../lib/utils.js";
import * as React from "react";
import { ColorField } from "./color-field.js";
import { NumberField } from "./number-field.js";
const KINDS = [
    { value: "linear", label: "Linear" },
    { value: "radial", label: "Radial" },
    { value: "conic", label: "Conic" },
];
function stopList(stops) {
    return stops.map((stop) => `${stop.color} ${stop.position}%`).join(", ");
}
/** The CSS for a gradient. */
function gradientCss(value) {
    const list = stopList(value.stops);
    if (value.kind === "radial")
        return `radial-gradient(${list})`;
    if (value.kind === "conic")
        return `conic-gradient(from ${value.angle}deg, ${list})`;
    return `linear-gradient(${value.angle}deg, ${list})`;
}
function clampPosition(position) {
    return Math.min(100, Math.max(0, position));
}
/** Puts the stops in order. Returns where the stop that was at `track` ended up. */
function sortStops(stops, track) {
    const entries = stops.map((stop, index) => ({ stop, index }));
    entries.sort((a, b) => a.stop.position - b.stop.position);
    return {
        stops: entries.map((entry) => entry.stop),
        index: entries.findIndex((entry) => entry.index === track),
    };
}
function GradientEditor({ className, value, onValueChange, onValueCommitted, disabled = false, "aria-label": ariaLabel, ...props }) {
    const { stops } = value;
    const [selectedState, setSelected] = React.useState(0);
    const selected = Math.min(selectedState, stops.length - 1);
    const stop = stops[selected];
    const trackRef = React.useRef(null);
    const handleRefs = React.useRef([]);
    // The index of the stop being dragged. It changes when the stop passes another.
    const dragIndex = React.useRef(null);
    // A stop to focus once the render that moved it is done.
    const pendingFocus = React.useRef(null);
    React.useEffect(() => {
        const index = pendingFocus.current;
        if (index !== null) {
            pendingFocus.current = null;
            handleRefs.current[index]?.focus();
        }
    });
    const emit = (next, reason) => onValueChange(next, { reason });
    const positionAt = (clientX) => {
        const rect = trackRef.current?.getBoundingClientRect();
        if (!rect || rect.width === 0)
            return 0;
        return Math.round(clampPosition(((clientX - rect.left) / rect.width) * 100));
    };
    /** Moves the stop at `index` to `position`. Returns its new index. */
    const moveStop = (index, position, reason) => {
        const current = stops[index];
        if (!current || current.position === position)
            return index;
        const next = stops.map((item, i) => i === index ? { ...item, position } : item);
        const sorted = sortStops(next, index);
        setSelected(sorted.index);
        emit({ ...value, stops: sorted.stops }, reason);
        return sorted.index;
    };
    const addStop = (position) => {
        let nearest = stops[0];
        for (const item of stops) {
            if (nearest === undefined ||
                Math.abs(item.position - position) <
                    Math.abs(nearest.position - position)) {
                nearest = item;
            }
        }
        if (!nearest)
            return;
        const added = [...stops, { color: nearest.color, position }];
        const sorted = sortStops(added, added.length - 1);
        setSelected(sorted.index);
        emit({ ...value, stops: sorted.stops }, "type");
        onValueCommitted?.();
    };
    const removeStop = (index) => {
        if (stops.length <= 2)
            return;
        const next = stops.filter((_, i) => i !== index);
        const neighbour = Math.max(0, index - 1);
        setSelected(neighbour);
        pendingFocus.current = neighbour;
        emit({ ...value, stops: next }, "type");
        onValueCommitted?.();
    };
    const updateSelected = (change, reason) => {
        if (change.position !== undefined) {
            const next = stops.map((item, i) => i === selected ? { ...item, ...change } : item);
            const sorted = sortStops(next, selected);
            setSelected(sorted.index);
            emit({ ...value, stops: sorted.stops }, reason);
        }
        else {
            emit({
                ...value,
                stops: stops.map((item, i) => i === selected ? { ...item, ...change } : item),
            }, reason);
        }
    };
    const endDrag = () => {
        if (dragIndex.current === null)
            return;
        dragIndex.current = null;
        onValueCommitted?.();
    };
    return (_jsxs("div", { ...props, "data-slot": "gradient-editor", role: "group", "aria-label": ariaLabel, className: cn("flex min-w-0 flex-col gap-2", disabled && "opacity-disabled", className), children: [_jsx("div", { ref: trackRef, "data-slot": "gradient-editor-track", 
                // Inset by half a handle (size-3), so the handles at 0% and 100% sit
                // inside the editor's edges (within the track's 1px border) instead of
                // overhanging them.
                className: "relative mx-1.5 h-control-sm rounded-control border", style: { background: `linear-gradient(90deg, ${stopList(stops)})` }, onClick: (event) => {
                    if (disabled || event.target !== event.currentTarget)
                        return;
                    addStop(positionAt(event.clientX));
                }, children: stops.map((item, index) => {
                    const isSelected = index === selected;
                    return (_jsx("button", { ref: (element) => {
                            handleRefs.current[index] = element;
                        }, type: "button", "data-slot": "gradient-editor-stop", "data-index": index, "data-selected": isSelected ? "true" : undefined, "aria-label": `Stop ${index + 1} of ${stops.length}, at ${item.position}%`, disabled: disabled, className: "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 cursor-default touch-none rounded-item-sm border outline-none focus-visible:ring-2 focus-visible:ring-ring data-selected:ring-2 data-selected:ring-primary", style: { left: `${item.position}%`, backgroundColor: item.color }, onPointerDown: (event) => {
                            if (event.button !== 0)
                                return;
                            event.currentTarget.setPointerCapture(event.pointerId);
                            dragIndex.current = index;
                            setSelected(index);
                        }, onPointerMove: (event) => {
                            if (dragIndex.current === null)
                                return;
                            if (!event.currentTarget.hasPointerCapture(event.pointerId))
                                return;
                            dragIndex.current = moveStop(dragIndex.current, positionAt(event.clientX), "scrub");
                        }, onPointerUp: endDrag, onPointerCancel: endDrag, onFocus: () => setSelected(index), onKeyDown: (event) => {
                            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                                event.preventDefault();
                                const amount = (event.shiftKey ? 10 : 1) *
                                    (event.key === "ArrowLeft" ? -1 : 1);
                                const target = Math.round(clampPosition(item.position + amount));
                                const moved = moveStop(index, target, "step");
                                if (moved !== index)
                                    pendingFocus.current = moved;
                                if (target !== item.position)
                                    onValueCommitted?.();
                            }
                            else if (event.key === "Delete" ||
                                event.key === "Backspace") {
                                event.preventDefault();
                                removeStop(index);
                            }
                        } }, index));
                }) }), _jsxs("div", { className: "flex gap-(--property-row-gap)", children: [_jsxs(Select, { items: KINDS, value: value.kind, disabled: disabled, onValueChange: (next) => {
                            if (next === null || next === value.kind)
                                return;
                            emit({ ...value, kind: next }, "type");
                            onValueCommitted?.();
                        }, children: [_jsx(SelectTrigger, { "data-slot": "gradient-editor-kind", size: "sm", "aria-label": "Gradient type", className: "w-full min-w-0 flex-1", children: _jsx(SelectValue, {}) }), _jsx(SelectContent, { alignItemWithTrigger: false, children: KINDS.map((kind) => (_jsx(SelectItem, { value: kind.value, children: kind.label }, kind.value))) })] }), value.kind === "radial" ? null : (_jsx(NumberField, { "data-slot": "gradient-editor-angle", "aria-label": "Angle", className: "w-20 shrink-0", unit: "\u00B0", disabled: disabled, value: value.angle, onValueChange: (angle, { reason }) => emit({ ...value, angle }, reason), onValueCommitted: () => onValueCommitted?.() }))] }), stop ? (_jsxs("div", { className: "flex gap-(--property-row-gap)", children: [_jsx(NumberField, { "data-slot": "gradient-editor-position", "aria-label": "Stop position", className: "w-20 shrink-0", unit: "%", min: 0, max: 100, disabled: disabled, value: stop.position, onValueChange: (position, { reason }) => updateSelected({ position }, reason), onValueCommitted: () => onValueCommitted?.() }), _jsx(ColorField, { "aria-label": "Stop colour", className: "flex-1", disabled: disabled, value: stop.color, onValueChange: (color, _rgba, { reason }) => updateSelected({ color }, reason), onValueCommitted: () => onValueCommitted?.() })] })) : null] }));
}
export { GradientEditor, gradientCss };
