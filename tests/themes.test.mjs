import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { convert as color, utils as cssColor } from "@asamuzakjp/css-color";
import { DomUtils, parseDocument } from "htmlparser2";
import postcss from "postcss";
import sharp from "sharp";
import { codeToHtml } from "shiki";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const LAYOUT_SLOT_KEYS = [
	"header",
	"mobileNav",
	"toc",
	"footnotes",
	"topics",
	"listing",
	"gallery",
	"directory",
	"hero",
	"footer",
	"search",
	"appendix",
	"links",
];

const DEFAULTS = {
	colors: {
		bg: { light: "249 249 249", dark: "28 30 32" },
		text: { light: "34 39 42", dark: "255 255 255" },
		link: { light: "85 123 118", dark: "199 200 203" },
		accent: { light: "203 41 65", dark: "41 188 136" },
		"accent-2": { light: "17 17 17", dark: "237 237 237" },
		quote: { light: "203 41 65", dark: "205 254 183" },
	},
	fonts: {
		"sans-font-name": "Roboto",
		"mono-font-name": "Roboto Mono",
		"accent-font-name": "",
	},
};

function listPresets() {
	return fs
		.readdirSync(ROOT, { withFileTypes: true })
		.filter(
			(d) =>
				d.isDirectory() &&
				!d.name.startsWith(".") &&
				!["layouts", "node_modules", "scripts", "tests"].includes(d.name) &&
				fs.existsSync(path.join(ROOT, d.name, "style.css")),
		)
		.map((d) => d.name)
		.sort();
}

function readPreset(name) {
	const file = path.join(ROOT, name, "theme.json");
	return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
}

function readArtwork(name) {
	const file = path.join(ROOT, name, "artwork.json");
	if (!fs.existsSync(file)) return {};
	const art = JSON.parse(fs.readFileSync(file, "utf8"));
	if (
		!art ||
		typeof art !== "object" ||
		Array.isArray(art) ||
		(art.og !== undefined && typeof art.og !== "string") ||
		(art.gallery !== undefined &&
			(!Array.isArray(art.gallery) ||
				art.gallery.some((item) => typeof item !== "string" || !item.trim())))
	) {
		throw new TypeError(`${file} has invalid artwork structure`);
	}
	return art;
}

function renderArtwork(drawing, prefix) {
	prefix = prefix.replace(/[^a-z0-9_-]/gi, "_");
	return drawing
		.replace(/var\(--(text|bg|accent|accent-2|link|quote)\)/g, "var(--theme-$1)")
		.replace(/\bid=["']([^"']+)["']/g, `id="${prefix}-$1"`)
		.replace(/url\(#/g, `url(#${prefix}-`)
		.replace(/href=(["'])#/g, `href=$1#${prefix}-`);
}

function parseRgb(raw) {
	const t = raw.trim();
	if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(t)) {
		const h =
			t.length === 4
				? t
						.slice(1)
						.split("")
						.map((c) => c + c)
						.join("")
				: t.slice(1);
		return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
	}
	return t.split(/\s+/).map(Number);
}

function luminance(raw) {
	return parseRgb(raw).reduce((sum, channel, idx) => {
		const c = channel / 255;
		const lin = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
		return sum + lin * [0.2126, 0.7152, 0.0722][idx];
	}, 0);
}

function contrast(a, b) {
	const l1 = luminance(a);
	const l2 = luminance(b);
	return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function resolveColors(preset) {
	const out = {};
	for (const role of ["bg", "text", "link", "accent", "accent-2", "quote"]) {
		out[role] = {
			light: preset.colors?.[role]?.light || DEFAULTS.colors[role].light,
			dark: preset.colors?.[role]?.dark || DEFAULTS.colors[role].dark,
		};
	}
	return out;
}

function resolveFonts(preset) {
	return {
		"sans-font-name": preset.fonts?.["sans-font-name"] ?? DEFAULTS.fonts["sans-font-name"],
		"mono-font-name": preset.fonts?.["mono-font-name"] ?? DEFAULTS.fonts["mono-font-name"],
		"accent-font-name": preset.fonts?.["accent-font-name"] ?? DEFAULTS.fonts["accent-font-name"],
	};
}

function themeStylesheets(name) {
	const preset = readPreset(name);
	const files = ["base.css", path.join("layouts", "appendix-content.css")];
	const layout = preset.layout ?? {};
	for (const slot of LAYOUT_SLOT_KEYS) {
		const value = layout[slot];
		if (!value) continue;
		assert.match(value, /^[a-z0-9-]+$/, `Invalid layout slot ${slot}="${value}" in ${name}/theme.json`);
		const rel = path.join("layouts", `${slot}-${value}.css`);
		assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing layout module ${rel} referenced by ${name}`);
		files.push(rel);
	}
	const stacked = path.join("layouts", "stacked-panes.css");
	if (fs.existsSync(path.join(ROOT, stacked))) files.push(stacked);
	files.push("article.css", path.join(name, "style.css"), "people.css", "contents.css", "spacing.css");
	return files;
}

function themeCss(name) {
	return themeStylesheets(name)
		.map((f) => fs.readFileSync(path.join(ROOT, f), "utf8"))
		.join("\n\n");
}

const isThemeColor = (value) =>
	typeof value === "string" &&
	cssColor.isColor(value) &&
	cssColor.extractDashedIdent(value).length === 0;

function contrastingTextColor(background, preferred, minimumContrast = 4.5) {
	if (!isThemeColor(background) || background.toLowerCase() === "currentcolor") return;
	const [red, green, blue, alpha] = color.colorToRgb(background);
	if (alpha !== 1) return;
	const relLum = (channels) => {
		const lin = channels.slice(0, 3).map((ch) => {
			const v = ch / 255;
			return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
		});
		return lin[0] * 0.2126 + lin[1] * 0.7152 + lin[2] * 0.0722;
	};
	const lum = relLum([red, green, blue]);
	if (isThemeColor(preferred) && preferred.toLowerCase() !== "currentcolor") {
		const ch = color.colorToRgb(preferred);
		const fg = relLum(ch);
		const ratio = (Math.max(lum, fg) + 0.05) / (Math.min(lum, fg) + 0.05);
		if (ch[3] === 1 && ratio >= minimumContrast) return preferred;
	}
	return (lum + 0.05) / 0.05 >= 1.05 / (lum + 0.05) ? "#000000" : "#ffffff";
}

function readableColor(background, preferred, minimumContrast = 4.5) {
	const target = contrastingTextColor(background);
	if (!target || !isThemeColor(preferred) || preferred.toLowerCase() === "currentcolor") return;
	if (contrastingTextColor(background, preferred, minimumContrast) === preferred) return preferred;
	const canvas = color.colorToRgb(background);
	const orig = color.colorToRgb(preferred);
	const fg = orig.slice(0, 3).map((ch, i) => ch * orig[3] + canvas[i] * (1 - orig[3]));
	const dest = color.colorToRgb(target);
	for (let p = 0; p <= 100; p += 10) {
		const a = p / 100;
		const mixed = fg.map((ch, i) => ch * (1 - a) + dest[i] * a);
		const cand = `rgb(${mixed.join(" ")})`;
		if (contrastingTextColor(background, cand, minimumContrast) === cand) return cand;
	}
	return target;
}

const readableSyntax = {
	name: "webtrotion-readable-syntax",
	pre(pre) {
		const style = String(pre.properties.style);
		const backgrounds = {
			light: style.match(/--shiki-light-bg:(#[\da-f]+)/i)?.[1],
			dark: style.match(/--shiki-dark-bg:(#[\da-f]+)/i)?.[1],
		};
		const colors = new Map();
		function adjust(node) {
			if (typeof node.properties.style === "string") {
				node.properties.style = node.properties.style.replace(
					/--shiki-(light|dark):(#[\da-f]+)/gi,
					(decl, mode, fg) => {
						const cached = colors.get(decl);
						if (cached) return cached;
						const next = `--shiki-${mode}:${readableColor(backgrounds[mode], fg) ?? fg}`;
						colors.set(decl, next);
						return next;
					},
				);
			}
			for (const child of node.children) {
				if (child.type === "element") adjust(child);
			}
		}
		adjust(pre);
	},
};

const ALL_PRESETS = listPresets();

test("repository discovers at least one preset", () => {
	assert.ok(ALL_PRESETS.length >= 20, `Expected >=20 presets, found ${ALL_PRESETS.length}`);
});

test("base.css and all layout modules parse cleanly, wrap in @layer layout, and use zero !important", () => {
	const files = [
		"base.css",
		...fs
			.readdirSync(path.join(ROOT, "layouts"))
			.filter((f) => f.endsWith(".css"))
			.map((f) => path.join("layouts", f)),
	];
	for (const file of files) {
		const raw = fs.readFileSync(path.join(ROOT, file), "utf8");
		assert.ok(!raw.includes("!important"), `${file} must not use !important`);
		const root = postcss.parse(raw, { from: file });
		let hasLayer = false;
		root.each((node) => {
			if (node.type === "comment") return;
			assert.equal(node.type, "atrule", `${file} top-level must be @layer layout`);
			assert.equal(node.name, "layer", `${file} must wrap rules in @layer layout`);
			assert.equal(node.params, "layout", `${file} must use @layer layout`);
			hasLayer = true;
		});
		assert.ok(hasLayer, `${file} must contain @layer layout`);
	}
});

test("shared search, rss, and spacing stylesheets parse cleanly", () => {
	for (const file of ["search.css", "rss.css", "spacing.css"]) {
		const raw = fs.readFileSync(path.join(ROOT, file), "utf8");
		assert.doesNotThrow(() => postcss.parse(raw, { from: file }), `${file} parse error`);
	}
});

test("icon sets cover identical core controls with valid SVG paths", () => {
	const sets = JSON.parse(fs.readFileSync(path.join(ROOT, "icons.json"), "utf8"));
	const names = Object.keys(sets);
	const used = ALL_PRESETS.map((name) => readPreset(name).iconSet).filter(Boolean);
	assert.deepEqual(names.sort(), [...new Set(used)].sort());
	const refKeys = Object.keys(sets[names[0]]).sort();
	for (const name of names) {
		assert.deepEqual(Object.keys(sets[name]).sort(), refKeys, `icon set ${name} key mismatch`);
		for (const [k, v] of Object.entries(sets[name])) {
			const paths = typeof v === "string" ? [v] : v.paths;
			assert.ok(Array.isArray(paths) && paths.length > 0, `${name}/${k} needs paths`);
			for (const d of paths) {
				assert.match(d, /^\s*[Mm][^<>]+$/, `${name}/${k} invalid path`);
			}
		}
	}
});

test("every preset has clean CSS (0 !important, 0 hardcoded colors, @layer preset, valid slots, WCAG AA)", () => {
	const rgbRe = /^\d{1,3} \d{1,3} \d{1,3}$/;
	for (const preset of ALL_PRESETS) {
		const manifest = readPreset(preset);
		const stylePath = path.join(ROOT, preset, "style.css");
		const raw = fs.readFileSync(stylePath, "utf8");

		assert.ok(!raw.includes("!important"), `${preset}/style.css must not use !important`);
		assert.ok(
			!/url\([^)]*\.(?:jpe?g|png|webp|gif)\b/i.test(raw),
			`${preset}/style.css must use pure SVG data URIs (no direct JPG/PNG/WebP)`,
		);

		const stripped = raw.replace(/url\([^)]*data:image[^)]*\)/g, "");
		assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(stripped), `${preset}/style.css must not hardcode hex colors`);
		assert.ok(!/\brgba?\(\s*\d+/i.test(stripped), `${preset}/style.css must not hardcode rgb()/rgba() colors`);

		const allowedVarRe = /^--(wt|theme|color|pf|tweet|bluesky|pele|webtrotion|font)-/;
		const root = postcss.parse(raw, { from: stylePath });
		root.walkDecls(/^--/, (decl) => {
			assert.match(decl.prop, allowedVarRe, `${preset}/style.css custom property "${decl.prop}" must start with --wt-`);
		});

		root.walkDecls("font-size", (decl) => {
			const selector = decl.parent?.selector ?? "";
			const isDropCap = /::first-letter/.test(selector);
			for (const m of decl.value.matchAll(/(\d*\.?\d+)rem/g)) {
				const rem = Number.parseFloat(m[1]);
				assert.ok(rem >= 0.75, `${preset}/style.css font-size "${decl.value}" on "${selector}" < 0.75rem`);
				if (!isDropCap) {
					assert.ok(rem <= 3.2, `${preset}/style.css font-size "${decl.value}" on "${selector}" > 3.2rem`);
				}
			}
		});
		assert.ok(
			!/text-\[\s*0?\.(?:[0-6]\d*|7[0-4]\d*)rem\s*\]/.test(raw),
			`${preset}/style.css uses sub-0.75rem Tailwind arbitrary font-size`,
		);

		let foundPresetLayer = false;
		root.each((node) => {
			if (node.type === "comment") return;
			assert.equal(node.type, "atrule", `${preset}/style.css must wrap in @layer preset`);
			assert.equal(node.name, "layer", `${preset}/style.css must use @layer preset`);
			assert.equal(node.params, "preset", `${preset}/style.css must target @layer preset`);
			foundPresetLayer = true;
		});
		assert.ok(foundPresetLayer, `${preset}/style.css must declare @layer preset`);

		for (const key of Object.keys(manifest.layout ?? {})) {
			assert.ok(LAYOUT_SLOT_KEYS.includes(key), `${preset} unknown layout slot ${key}`);
		}
		assert.ok(manifest.layout?.appendix, `${preset}/theme.json must declare layout.appendix`);

		const fullCss = themeCss(preset);
		assert.doesNotThrow(() => postcss.parse(fullCss), `${preset} combined CSS parse error`);

		const colors = resolveColors(manifest);
		for (const role of ["bg", "text", "link", "accent", "accent-2", "quote"]) {
			assert.match(colors[role].light, rgbRe, `${preset} ${role}.light must be RGB`);
			assert.match(colors[role].dark, rgbRe, `${preset} ${role}.dark must be RGB`);
		}
		for (const mode of ["light", "dark"]) {
			const bg = colors.bg[mode];
			const txt = colors.text[mode];
			assert.equal(luminance(bg) > luminance(txt), mode === "light", `${preset} ${mode} reversed polarity`);
			for (const role of ["text", "link", "quote"]) {
				const r = contrast(bg, colors[role][mode]);
				assert.ok(r >= 4.5, `${preset} ${mode} ${role} contrast ${r.toFixed(2)} < 4.5`);
			}
		}

		if (manifest.notionColors) {
			for (const [nKey, spec] of Object.entries(manifest.notionColors)) {
				for (const mode of ["light", "dark"]) {
					const [ntxt, nbg, ntag] = spec[mode];
					const rBg = contrast(ntxt, nbg);
					const rTag = contrast(ntxt, ntag);
					assert.ok(rBg >= 4.5, `${preset} ${mode} notionColors.${nKey} txt/bg contrast ${rBg.toFixed(2)} < 4.5`);
					assert.ok(rTag >= 4.5, `${preset} ${mode} notionColors.${nKey} txt/tag contrast ${rTag.toFixed(2)} < 4.5`);
				}
			}
		}
	}
});

test("navigation selectors distinguish the active link from aria-current=false", () => {
	for (const preset of ALL_PRESETS) {
		postcss.parse(themeCss(preset)).walkRules((rule) => {
			if (!rule.selector.includes(".nav-link")) return;
			assert.doesNotMatch(rule.selector, /\[aria-current\s*\]/, preset);
		});
	}
});

test("the preset guide lists the resolved palettes and typefaces", () => {
	const guide = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
	const toHex = (rgb) =>
		"#" +
		parseRgb(rgb)
			.map((value) => value.toString(16).padStart(2, "0"))
			.join("")
			.toUpperCase();
	for (const preset of ALL_PRESETS) {
		const manifest = readPreset(preset);
		const colors = resolveColors(manifest);
		const fonts = resolveFonts(manifest);
		const row = guide
			.split("\n")
			.find((line) => line.startsWith("| ") && line.includes("`" + preset + "`"));
		assert.ok(row, preset);
		const columns = row.split("|").map((cell) => cell.trim());
		for (const [i, mode] of ["light", "dark"].entries()) {
			const codes = ["bg", "text", "accent"].map((role) => toHex(colors[role][mode]));
			assert.deepEqual(columns[i + 3].match(/#[0-9A-F]{6}/g), codes, preset);
		}
		assert.equal(
			columns[5],
			[fonts["accent-font-name"] || "Body", fonts["sans-font-name"], fonts["mono-font-name"]].join(" / "),
			preset,
		);
	}
});

test("people styles cover the author and response directories for every preset", () => {
	const css = fs.readFileSync(path.join(ROOT, "people.css"), "utf8");
	const root = postcss.parse(css);
	root.walkDecls((decl) => assert.ok(!decl.important, decl.toString()));
	for (const preset of ALL_PRESETS) {
		const scope = `[data-wt-theme="${preset}"]`;
		const surfaces = new Set();
		root.walkRules(({ selector }) => {
			if (!selector.includes(scope)) return;
			if (selector.includes("[data-author-initials]")) surfaces.add("authors");
			if (selector.includes("#autogenerated-webmentions")) surfaces.add("responses");
		});
		assert.deepEqual(surfaces, new Set(["authors", "responses"]), preset);
	}
});

test("article and reference rules stay scoped to themed screen layouts", () => {
	for (const [file, layer] of [
		["article.css", "preset"],
		["contents.css", "preset"],
		["layouts/appendix-content.css", "layout"],
	]) {
		const css = fs.readFileSync(path.join(ROOT, file), "utf8");
		const root = postcss.parse(css);
		root.walkDecls((decl) => assert.ok(!decl.important, decl.toString()));
		for (const node of root.nodes.filter((n) => n.type !== "comment")) {
			assert.equal(node.name, "layer", file);
			assert.equal(node.params, layer, file);
			for (const rule of node.nodes.filter((child) => child.type !== "comment")) {
				assert.equal(rule.name, "media", file);
				assert.match(rule.params, /^screen\b/, file);
			}
		}
	}
});

test("gallery artwork illustrations are safe and have locally scoped paint and clip references", () => {
	for (const preset of ALL_PRESETS) {
		const files = readArtwork(preset).gallery ?? [];
		if (!files.length) continue;
		const drawings = files.map((file) => renderArtwork(file, "card-1"));
		assert.equal(new Set(drawings).size, files.length, preset);
		for (const svg of drawings) {
			assert.match(svg, /^<svg\b/);
			assert.doesNotMatch(svg, /<script|\son\w+=|href=["'](?!#)/i);
			for (const [, id] of svg.matchAll(/(?:url\(#|href=["']#)([^)"']+)/g)) {
				assert.ok(id.startsWith("card-1-") && svg.includes('id="' + id + '"'), `${preset}: ${id}`);
			}
		}
	}
});

test("OG artwork resolves color roles, reserves space, and rasterizes at 1200x630", async () => {
	const palette = {
		bg: "#fff",
		text: "#222",
		accent: "#d20",
		"accent-2": "#354",
		link: "#69c",
		quote: "#653",
	};
	for (const preset of ALL_PRESETS) {
		const og = readArtwork(preset).og;
		if (!og) continue;
		const svg = og.replace(/var\(--([\w-]+)\)/g, (token, role) => palette[role] ?? token);
		assert.doesNotMatch(svg, /var\(--/, preset);
		assert.doesNotMatch(svg, /<script|\son\w+=/i, preset);
		const [, x, width] = svg.match(/data-content="(\d+) (\d+)"/) ?? [];
		const left = Number(x ?? 100);
		const w = Number(width ?? 1000);
		assert.ok(left >= 0 && w >= 600 && left + w <= 1200, preset);
		const { info } = await sharp(Buffer.from(svg)).raw().toBuffer({ resolveWithObject: true });
		assert.deepEqual([info.width, info.height], [1200, 630], preset);
	}
});

test("syntax colors preserve the source and meet 4.5:1 against both code backgrounds", async () => {
	const code = '// --shiki-light:#ffffff\nconst first = (items) => items[0] ?? "<missing>";';
	for (const preset of ALL_PRESETS) {
		const shiki = readPreset(preset).shiki ?? { light: "github-light", dark: "github-dark-dimmed" };
		const html = await codeToHtml(code, {
			lang: "javascript",
			themes: shiki,
			defaultColor: false,
			transformers: [readableSyntax],
		});
		const tree = parseDocument(html);
		assert.equal(DomUtils.textContent(tree), code, preset);
		const nodes = DomUtils.findAll((node) => Boolean(node.attribs.style), tree.children);
		assert.ok(nodes.length > 2, preset);
		for (const mode of ["light", "dark"]) {
			const value = (node, suffix = "") =>
				node.attribs.style.match(new RegExp(`--shiki-${mode}${suffix}:([^;]+)`))?.[1];
			const background = value(nodes[0], "-bg");
			assert.ok(background, preset);
			for (const node of nodes) {
				const token = value(node);
				if (token) assert.equal(contrastingTextColor(background, token), token, `${preset} ${mode} ${token}`);
			}
		}
	}
});
