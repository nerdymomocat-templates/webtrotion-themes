import console from "node:console";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rawName = process.argv[2]?.trim().toLowerCase();

if (!rawName || !/^[a-z0-9_-]+$/.test(rawName) || ["classic", "layouts", "scripts", "tests", "node_modules"].includes(rawName)) {
	console.error("Usage: npm run new-theme -- <preset-name>");
	console.error("Preset names must use lowercase letters, digits, hyphens, or underscores (e.g. 'ocean-ink').");
	process.exit(1);
}

const targetDir = path.join(ROOT, rawName);
if (fs.existsSync(targetDir)) {
	console.error(`Preset "${rawName}" already exists at ${targetDir}`);
	process.exit(1);
}

const displayName = rawName
	.split(/[-_]+/)
	.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
	.join(" ");

fs.mkdirSync(targetDir, { recursive: true });

const manifest = {
	$schema: "../theme.schema.json",
	name: displayName,
	tagline: "Custom Webtrotion theme preset.",
	iconSet: "swiss",
	layout: {
		header: "split-bar",
		mobileNav: "dropdown-card",
		toc: "rail-right",
		footnotes: "margin-right",
		topics: "top-strip",
		listing: "editorial-stack",
		gallery: "uniform-grid",
		directory: "ruled-columns",
		hero: "dateline",
		footer: "split-bar",
		search: "command-center",
		appendix: "colophon-grid",
		links: "editorial-hairline",
	},
	colors: {
		bg: { light: "250 249 246", dark: "17 19 23" },
		text: { light: "22 26 32", dark: "242 244 248" },
		link: { light: "25 78 168", dark: "130 192 255" },
		accent: { light: "168 42 58", dark: "242 128 142" },
		"accent-2": { light: "34 42 56", dark: "218 224 236" },
		quote: { light: "78 86 98", dark: "176 186 202" },
	},
	fonts: {
		"sans-font-name": "Inter",
		"mono-font-name": "JetBrains Mono",
		"accent-font-name": "Fraunces",
	},
	shiki: { light: "github-light", dark: "github-dark-dimmed" },
	og: { style: "editorial", radius: 8, pattern: "none" },
};

const styleCss = `@layer preset {
	@media screen {
		[data-wt-theme="${rawName}"] {
			--wt-surface: color-mix(in srgb, var(--theme-text) 4%, var(--theme-bg));
			--wt-border: color-mix(in srgb, var(--theme-text) 16%, transparent);
		}
	}
}
`;

fs.writeFileSync(path.join(targetDir, "theme.json"), JSON.stringify(manifest, null, "\t") + "\n", "utf8");
fs.writeFileSync(path.join(targetDir, "style.css"), styleCss, "utf8");

console.log(`Created new theme preset at ${rawName}/`);
console.log(`Next steps:`);
console.log(`  1. Customize ${rawName}/theme.json and ${rawName}/style.css (plus optional ${rawName}/artwork.json)`);
console.log(`  2. Add "${rawName}" to people.css and README.md if maintaining the full catalog`);
console.log(`  3. Preview locally in Webtrotion:`);
console.log(`     WEBTROTION_THEMES_DIR="${ROOT}" WEBTROTION_THEME_PRESET="${rawName}" npm run dev`);
