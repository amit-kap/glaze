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
export { gradientCss, stopList };
