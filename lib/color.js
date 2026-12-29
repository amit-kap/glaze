// Colour parsing and conversion for the ColorPicker. Everything goes through
// sRGB: r, g, b are 0-255 and a is 0-1. OKLCH values outside sRGB are clamped.
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const round = (n, digits = 0) => {
    const f = 10 ** digits;
    return Math.round(n * f) / f;
};
// --- HSV ------------------------------------------------------------------
/** h in degrees, s and v in 0-1. */
export function hsvaToRgba({ h, s, v, a }) {
    const f = (n) => {
        const k = (n + h / 60) % 6;
        return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    };
    return { r: f(5) * 255, g: f(3) * 255, b: f(1) * 255, a };
}
/** `hue` is kept when the colour has none (greys), so dragging doesn't jump. */
export function rgbaToHsva({ r, g, b, a }, hue = 0) {
    const R = r / 255;
    const G = g / 255;
    const B = b / 255;
    const max = Math.max(R, G, B);
    const d = max - Math.min(R, G, B);
    let h = hue;
    if (d > 0) {
        if (max === R)
            h = ((G - B) / d) % 6;
        else if (max === G)
            h = (B - R) / d + 2;
        else
            h = (R - G) / d + 4;
        h = (h * 60 + 360) % 360;
    }
    return { h, s: max === 0 ? 0 : d / max, v: max, a };
}
// --- HSL ------------------------------------------------------------------
export function rgbaToHsl({ r, g, b }) {
    const { h, s: sv, v } = rgbaToHsva({ r, g, b, a: 1 });
    const l = v * (1 - sv / 2);
    const s = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
    return { h, s: s * 100, l: l * 100 };
}
export function hslToRgba(h, s, l, a = 1) {
    const S = clamp(s, 0, 100) / 100;
    const L = clamp(l, 0, 100) / 100;
    const v = L + S * Math.min(L, 1 - L);
    return hsvaToRgba({
        h: ((h % 360) + 360) % 360,
        s: v === 0 ? 0 : 2 * (1 - L / v),
        v,
        a,
    });
}
// --- OKLCH ----------------------------------------------------------------
const toLinear = (c) => {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (x) => {
    const c = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
    return clamp(c, 0, 1) * 255;
};
/** l in 0-100, c roughly 0-0.4, h in degrees. */
export function rgbaToOklch({ r, g, b }) {
    const R = toLinear(r);
    const G = toLinear(g);
    const B = toLinear(b);
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    const c = Math.hypot(A, Bb);
    // Hue is meaningless for greys; report 0 rather than numeric noise.
    const h = c < 1e-4 ? 0 : ((Math.atan2(Bb, A) * 180) / Math.PI + 360) % 360;
    return { l: L * 100, c, h };
}
// Oklab → sRGB via the LMS matrix, shared by the oklch (polar) and
// oklab (cartesian) notations.
function oklabToSrgb(L, A, B) {
    const l_ = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m_ = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const s_ = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    return {
        r: fromLinear(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_),
        g: fromLinear(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_),
        b: fromLinear(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_),
    };
}
export function oklchToRgba(l, c, h, a = 1) {
    const L = clamp(l, 0, 100) / 100;
    const A = Math.max(c, 0) * Math.cos((h * Math.PI) / 180);
    const B = Math.max(c, 0) * Math.sin((h * Math.PI) / 180);
    return { ...oklabToSrgb(L, A, B), a };
}
/** l in 0-100, a and b roughly -0.4-0.4. */
export function oklabToRgba(l, a, b, alpha = 1) {
    return { ...oklabToSrgb(clamp(l, 0, 100) / 100, a, b), a: alpha };
}
// Display P3 → linear sRGB (P3 gamma-encoded → linearize → gamut matrix).
const p3LinearToSrgb = (r, g, b) => ({
    r: 1.22484 * r - 0.22483 * g - 0.00005 * b,
    g: -0.04204 * r + 1.04191 * g + 0.00001 * b,
    b: -0.01964 * r - 0.07866 * g + 1.09856 * b,
});
/** Parses color(<space> r g b / a) for the sRGB family and Display P3. */
function colorFunctionToRgba(space, r, g, b, a) {
    if (space === "srgb")
        return { r: r * 255, g: g * 255, b: b * 255, a };
    if (space === "srgb-linear")
        return { r: fromLinear(r), g: fromLinear(g), b: fromLinear(b), a };
    if (space === "display-p3") {
        const lin = p3LinearToSrgb(toLinear(r * 255), toLinear(g * 255), toLinear(b * 255));
        return {
            r: fromLinear(lin.r),
            g: fromLinear(lin.g),
            b: fromLinear(lin.b),
            a,
        };
    }
    return null;
}
// --- Named colours ----------------------------------------------------------
// The CSS named colours as "name rrggbb" pairs. Parsing needs no DOM, so it
// works on a server. A Map, so that a word like "constructor" finds nothing.
const namedWords = `
  aliceblue f0f8ff antiquewhite faebd7 aqua 00ffff aquamarine 7fffd4
  azure f0ffff beige f5f5dc bisque ffe4c4 black 000000
  blanchedalmond ffebcd blue 0000ff blueviolet 8a2be2 brown a52a2a
  burlywood deb887 cadetblue 5f9ea0 chartreuse 7fff00 chocolate d2691e
  coral ff7f50 cornflowerblue 6495ed cornsilk fff8dc crimson dc143c
  cyan 00ffff darkblue 00008b darkcyan 008b8b darkgoldenrod b8860b
  darkgray a9a9a9 darkgreen 006400 darkgrey a9a9a9 darkkhaki bdb76b
  darkmagenta 8b008b darkolivegreen 556b2f darkorange ff8c00
  darkorchid 9932cc darkred 8b0000 darksalmon e9967a darkseagreen 8fbc8f
  darkslateblue 483d8b darkslategray 2f4f4f darkslategrey 2f4f4f
  darkturquoise 00ced1 darkviolet 9400d3 deeppink ff1493
  deepskyblue 00bfff dimgray 696969 dimgrey 696969 dodgerblue 1e90ff
  firebrick b22222 floralwhite fffaf0 forestgreen 228b22 fuchsia ff00ff
  gainsboro dcdcdc ghostwhite f8f8ff gold ffd700 goldenrod daa520
  gray 808080 green 008000 greenyellow adff2f grey 808080 honeydew f0fff0
  hotpink ff69b4 indianred cd5c5c indigo 4b0082 ivory fffff0 khaki f0e68c
  lavender e6e6fa lavenderblush fff0f5 lawngreen 7cfc00
  lemonchiffon fffacd lightblue add8e6 lightcoral f08080 lightcyan e0ffff
  lightgoldenrodyellow fafad2 lightgray d3d3d3 lightgreen 90ee90
  lightgrey d3d3d3 lightpink ffb6c1 lightsalmon ffa07a
  lightseagreen 20b2aa lightskyblue 87cefa lightslategray 778899
  lightslategrey 778899 lightsteelblue b0c4de lightyellow ffffe0
  lime 00ff00 limegreen 32cd32 linen faf0e6 magenta ff00ff maroon 800000
  mediumaquamarine 66cdaa mediumblue 0000cd mediumorchid ba55d3
  mediumpurple 9370db mediumseagreen 3cb371 mediumslateblue 7b68ee
  mediumspringgreen 00fa9a mediumturquoise 48d1cc mediumvioletred c71585
  midnightblue 191970 mintcream f5fffa mistyrose ffe4e1 moccasin ffe4b5
  navajowhite ffdead navy 000080 oldlace fdf5e6 olive 808000
  olivedrab 6b8e23 orange ffa500 orangered ff4500 orchid da70d6
  palegoldenrod eee8aa palegreen 98fb98 paleturquoise afeeee
  palevioletred db7093 papayawhip ffefd5 peachpuff ffdab9 peru cd853f
  pink ffc0cb plum dda0dd powderblue b0e0e6 purple 800080
  rebeccapurple 663399 red ff0000 rosybrown bc8f8f royalblue 4169e1
  saddlebrown 8b4513 salmon fa8072 sandybrown f4a460 seagreen 2e8b57
  seashell fff5ee sienna a0522d silver c0c0c0 skyblue 87ceeb
  slateblue 6a5acd slategray 708090 slategrey 708090 snow fffafa
  springgreen 00ff7f steelblue 4682b4 tan d2b48c teal 008080
  thistle d8bfd8 tomato ff6347 turquoise 40e0d0 violet ee82ee wheat f5deb3
  white ffffff whitesmoke f5f5f5 yellow ffff00 yellowgreen 9acd32
`
    .trim()
    .split(/\s+/);
const named = new Map();
for (let i = 0; i < namedWords.length; i += 2)
    named.set(namedWords[i], namedWords[i + 1]);
// --- HWB, Lab and LCH -------------------------------------------------------
/** w and b in 0-100. From 100 together they make a grey. */
function hwbToRgba(h, w, b, a) {
    const W = clamp(w, 0, 100) / 100;
    const B = clamp(b, 0, 100) / 100;
    if (W + B >= 1) {
        const grey = (W / (W + B)) * 255;
        return { r: grey, g: grey, b: grey, a };
    }
    const pure = hslToRgba(h, 100, 50);
    const mix = (c) => c * (1 - W - B) + W * 255;
    return { r: mix(pure.r), g: mix(pure.g), b: mix(pure.b), a };
}
// CIE Lab as CSS defines it: relative to D50, so it is adapted to D65 (Bradford)
// on the way to sRGB. l in 0-100, a and b roughly -125-125.
function labToRgba(l, a, b, alpha) {
    const L = clamp(l, 0, 100);
    const e = 216 / 24389;
    const k = 24389 / 27;
    const fy = (L + 16) / 116;
    const inverse = (f) => (f ** 3 > e ? f ** 3 : (116 * f - 16) / k);
    const x = inverse(a / 500 + fy) * (0.3457 / 0.3585);
    const y = L > k * e ? fy ** 3 : L / k;
    const z = inverse(fy - b / 200) * ((1 - 0.3457 - 0.3585) / 0.3585);
    const X = 0.955473421488075 * x - 0.02309845494876471 * y + 0.06325924320057072 * z;
    const Y = -0.0283697093338637 * x + 1.0099953980813041 * y + 0.021041441191917323 * z;
    const Z = 0.012314014864481998 * x - 0.020507649298898964 * y + 1.330365926242124 * z;
    return {
        r: fromLinear((12831 / 3959) * X - (329 / 214) * Y - (1974 / 3959) * Z),
        g: fromLinear((-851781 / 878810) * X + (1648619 / 878810) * Y + (36519 / 878810) * Z),
        b: fromLinear((705 / 12673) * X - (2585 / 12673) * Y + (705 / 667) * Z),
        a: alpha,
    };
}
// A hue in degrees, from any CSS angle unit.
function hueDegrees(token) {
    const n = channel(token, 360);
    if (n === null)
        return null;
    if (token?.endsWith("turn"))
        return n * 360;
    if (token?.endsWith("grad"))
        return n * 0.9;
    if (token?.endsWith("rad"))
        return (n * 180) / Math.PI;
    return n;
}
// --- Parsing --------------------------------------------------------------
const hex2 = (n) => Math.round(clamp(n, 0, 255))
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();
// A CSS number or percentage, as a 0-1 fraction when it ends in %.
// `none` paints as 0.
function channel(token, scale) {
    if (token === undefined)
        return null;
    if (token === "none")
        return 0;
    const pct = token.endsWith("%");
    const n = Number.parseFloat(token);
    if (Number.isNaN(n))
        return null;
    return pct ? (n / 100) * scale : n;
}
function alphaOf(token) {
    if (token === undefined)
        return 1;
    const v = channel(token, 1);
    return v === null ? 1 : clamp(v, 0, 1);
}
/** Parses #rgb, #rgba, #rrggbb, #rrggbbaa, the CSS colour names, transparent,
    rgb(), hsl(), hwb(), lab(), lch(), oklch(), oklab() and color(). Returns null
    for what is not a fixed colour (var(), currentColor, inherit, system
    colours) and for color-mix(), which is not supported. */
export function parseColor(input) {
    const text = input.trim().toLowerCase();
    if (text === "transparent")
        return { r: 0, g: 0, b: 0, a: 0 };
    const code = named.get(text);
    if (code)
        return parseColor(`#${code}`);
    const hex = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(text);
    if (hex) {
        let h = hex[1];
        if (h.length <= 4)
            h = [...h].map((c) => c + c).join("");
        const n = (i) => Number.parseInt(h.slice(i, i + 2), 16);
        return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
    }
    const fn = /^(rgba?|hsla?|hwb|lab|lch|oklch|oklab|color)\(\s*([^)]+?)\s*\)$/.exec(text);
    if (!fn)
        return null;
    // The legacy comma syntax has no `none`.
    if (fn[2].includes(",") && fn[2].includes("none"))
        return null;
    const [body, alpha] = fn[2].split("/").map((s) => s.trim());
    const parts = body.split(/[\s,]+/).filter(Boolean);
    // Legacy comma syntax carries alpha as a fourth value.
    const a = alphaOf(alpha ?? (parts.length > 3 ? parts[3] : undefined));
    const [p0, p1, p2] = parts;
    if (fn[1].startsWith("rgb")) {
        const r = channel(p0, 255);
        const g = channel(p1, 255);
        const b = channel(p2, 255);
        if (r === null || g === null || b === null)
            return null;
        return { r: clamp(r, 0, 255), g: clamp(g, 0, 255), b: clamp(b, 0, 255), a };
    }
    if (fn[1].startsWith("hsl")) {
        const h = hueDegrees(p0);
        const s = channel(p1, 100);
        const l = channel(p2, 100);
        if (h === null || s === null || l === null)
            return null;
        return hslToRgba(h, s, l, a);
    }
    if (fn[1] === "hwb") {
        const h = hueDegrees(p0);
        const w = channel(p1, 100);
        const b = channel(p2, 100);
        if (h === null || w === null || b === null)
            return null;
        return hwbToRgba(h, w, b, a);
    }
    if (fn[1] === "lab") {
        const l = channel(p0, 100);
        const ab = channel(p1, 125);
        const bb = channel(p2, 125);
        if (l === null || ab === null || bb === null)
            return null;
        return labToRgba(l, ab, bb, a);
    }
    if (fn[1] === "lch") {
        const l = channel(p0, 100);
        const c = channel(p1, 150);
        const h = hueDegrees(p2);
        if (l === null || c === null || h === null)
            return null;
        const A = Math.max(c, 0) * Math.cos((h * Math.PI) / 180);
        const B = Math.max(c, 0) * Math.sin((h * Math.PI) / 180);
        return labToRgba(l, A, B, a);
    }
    if (fn[1] === "color") {
        // color(<space> r g b): parts[0] is the space, not a channel.
        const r = channel(p1, 1);
        const g = channel(p2, 1);
        const b = channel(parts[3], 1);
        if (r === null || g === null || b === null)
            return null;
        return colorFunctionToRgba(p0, r, g, b, alphaOf(alpha));
    }
    if (fn[1] === "oklab") {
        const l = channel(p0, 100);
        const ab = channel(p1, 0.4);
        const bb = channel(p2, 0.4);
        if (l === null || ab === null || bb === null)
            return null;
        return oklabToRgba(p0.endsWith("%") ? l : l * 100, ab, bb, a);
    }
    const l = channel(p0, 100);
    const c = channel(p1, 0.4);
    const h = hueDegrees(p2);
    if (l === null || c === null || h === null)
        return null;
    // A bare lightness is 0-1 in CSS oklch(); a percentage is 0-100.
    return oklchToRgba(p0.endsWith("%") ? l : l * 100, c, h, a);
}
// --- Formatting -----------------------------------------------------------
export function formatColor(color, format) {
    const { r, g, b, a } = color;
    const alpha = a < 1 ? ` / ${round(a * 100)}%` : "";
    switch (format) {
        case "hex":
            return `#${hex2(r)}${hex2(g)}${hex2(b)}${a < 1 ? hex2(a * 255) : ""}`;
        case "rgb":
            return `rgb(${round(r)} ${round(g)} ${round(b)}${alpha})`;
        case "hsl": {
            const { h, s, l } = rgbaToHsl(color);
            return `hsl(${round(h)} ${round(s)}% ${round(l)}%${alpha})`;
        }
        case "oklch": {
            const { l, c, h } = rgbaToOklch(color);
            return `oklch(${round(l, 1)}% ${round(c, 3)} ${round(h, 1)}${alpha})`;
        }
    }
}
// --- Contrast -------------------------------------------------------------
/** WCAG relative luminance, 0–1. Alpha is ignored: judge the colour, not the
    composite, so pills and overlays keep a stable reading. */
export function relativeLuminance({ r, g, b }) {
    const linear = (channel) => {
        const c = channel / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}
/** WCAG contrast ratio between two colours: 1 (none) to 21 (black on white). */
export function contrastRatio(a, b) {
    const first = relativeLuminance(a);
    const second = relativeLuminance(b);
    return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
