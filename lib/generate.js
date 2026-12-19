import { glazeBaseline } from "./config.js";
function kindOf(selector) {
    if (selector.includes(":not(.dark"))
        return "pins";
    return selector.includes(".dark") ? "dark" : "light";
}
function parse(css) {
    const blocks = {
        light: new Map(),
        dark: new Map(),
        pins: new Map(),
    };
    const body = css
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/@import[^;]*;/g, "");
    let i = 0;
    while (i < body.length) {
        while (i < body.length && /\s/.test(body[i]))
            i++;
        if (i >= body.length)
            break;
        const open = body.indexOf("{", i);
        if (open === -1) {
            throw new Error(`Invalid theme CSS: expected "{" near "${body.slice(i, i + 40)}"`);
        }
        const selector = body.slice(i, open).trim();
        if (!selector)
            throw new Error("Invalid theme CSS: rule has no selector");
        if (selector.startsWith("@")) {
            throw new Error(`Unsupported theme CSS: ${selector} at the top level`);
        }
        let depth = 1;
        let close = open + 1;
        while (close < body.length && depth > 0) {
            if (body[close] === "{")
                depth++;
            else if (body[close] === "}")
                depth--;
            if (depth > 1) {
                throw new Error(`Unsupported theme CSS: nested rule inside ${selector}`);
            }
            close++;
        }
        if (depth !== 0)
            throw new Error(`Invalid theme CSS: unclosed rule ${selector}`);
        const decls = body.slice(open + 1, close - 1);
        const block = blocks[kindOf(selector)];
        for (const decl of decls.split(";")) {
            const text = decl.trim();
            if (!text)
                continue;
            const colon = text.indexOf(":");
            if (colon === -1) {
                throw new Error(`Invalid theme CSS: "${text}" in ${selector} is not a declaration`);
            }
            block.set(text.slice(0, colon).trim(), text.slice(colon + 1).trim());
        }
        i = close;
    }
    return blocks;
}
/**
 * A theme file's declarations by rule kind, e.g. `readThemeCss(css).dark.get("--brand")`.
 * Only what the file itself sets: optional inputs it leaves out come from Nova.
 */
export const readThemeCss = (css) => parse(css);
const rule = (selector, block) => `${selector} {\n${[...block].map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}\n`;
/**
 * Builds the theme stylesheet for a parsed config.
 * @param baseCss the CSS of the theme named in `config.extends`
 */
export function generateThemeCss(config, baseCss) {
    const { light, dark, pins } = parse(baseCss);
    const set = (block, values) => {
        for (const [k, v] of Object.entries(values ?? {}))
            if (v !== undefined)
                block.set(`--${k}`, v);
    };
    // Colour is per mode.
    set(light, config.color?.light);
    set(dark, config.color?.dark);
    // Everything else holds in both modes: set it on the light rule, and on the
    // dark rule too where the base theme gave it a dark value of its own.
    for (const group of [
        config.shape,
        config.space,
        config.type,
        config.motion,
        config.components,
    ]) {
        set(light, group);
        for (const [k, v] of Object.entries(group ?? {}))
            if (v !== undefined && dark.has(`--${k}`))
                dark.set(`--${k}`, v);
    }
    // Pins reproduce the base palette's exact light neutrals. Once the light
    // palette changes they no longer match it, so they're dropped and the
    // derivation runs instead — except the config's own system-token
    // overrides, which are explicit and keep their value either way. Light
    // pins need a :not() rule so they don't leak into dark mode; dark pins
    // sit inside the dark rule, which only ever matches in dark.
    const keepPins = pins.size > 0 && Object.keys(config.color?.light ?? {}).length === 0;
    const lightPins = keepPins ? new Map(pins) : new Map();
    set(lightPins, config.system?.light);
    set(dark, config.system?.dark);
    // Elevation is one set for both modes, or a set per mode. Nova's dark rule
    // has its own (stronger) shadows, so a single set must replace them too.
    const elevation = config.elevation;
    const split = elevation && ("light" in elevation || "dark" in elevation);
    const lightElevation = split
        ? elevation.light
        : elevation;
    const darkElevation = split
        ? elevation.dark
        : elevation;
    set(light, lightElevation);
    for (const [k, v] of Object.entries(darkElevation ?? {}))
        if (v !== undefined)
            dark.set(`--${k}`, v);
    // Fonts: importing the base theme's file loads its fonts, resolved from
    // inside Glaze (Nova's font comes with globals.css; base.css leaves it out). Its rules are scoped
    // to its own name, so they don't touch this theme.
    const imports = [
        ...(config.extends === "nova"
            ? []
            : [`@amit-kap/glaze/themes/${config.extends}.css`]),
        ...(config.fonts ?? []),
    ];
    const t = `[data-theme="${config.name}"]`;
    return [
        // Identifies the format and the library defaults this file was written
        // against, so an older export can be recognised instead of drifting.
        `/* Glaze theme v${config.version} · baseline @amit-kap/glaze ${glazeBaseline} */\n`,
        `/*\n * ${config.name}: generated by Glaze from a config, extending ${config.extends}.\n` +
            ` * Don't edit by hand: change the config and generate again.\n */\n`,
        // The config itself, so the file can be loaded back into the showcase.
        `/* glaze-config ${JSON.stringify(config).replaceAll("*/", "*\\/")} */\n`,
        imports.map((i) => `@import "${i}";`).join("\n") +
            (imports.length ? "\n" : ""),
        // `.light` forces light on a subtree of a dark page.
        rule(`${t},\n${t} .light`, light),
        rule(`${t}.dark,\n.dark ${t}:not(.light, .light *),\n${t} .dark`, dark),
        lightPins.size
            ? rule(`${t}:not(.dark, .dark *),\n${t} .light`, lightPins)
            : "",
    ]
        .filter(Boolean)
        .join("\n");
}
/** Reads the config embedded in a generated theme file, if there is one. */
export function readEmbeddedConfig(css) {
    const match = css.match(/\/\* glaze-config (\{[\s\S]*?\}) \*\//);
    return match ? JSON.parse(match[1]) : undefined;
}
