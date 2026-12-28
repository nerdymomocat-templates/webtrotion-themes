/* global document, getComputedStyle, requestAnimationFrame */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import console from "node:console";
import { createRequire } from "node:module";
import { URL } from "node:url";

const roots = process.argv.slice(2).map((dir) => fs.realpathSync(dir));
assert.equal(roots.length, 2, "Pass the main build and the Classic build");
assert.notEqual(roots[0], roots[1], "Use separate build directories");
const routes = roots.map((root) =>
	fs
		.readdirSync(root, { recursive: true })
		.filter((file) => file.endsWith(".html") && !file.startsWith("_astro/"))
		.sort(),
);
assert.ok(routes[0].length, "No HTML pages found");
assert.deepEqual(routes[1], routes[0], "Different page sets");

const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const sizes = [
	[320, 844],
	[768, 900],
	[1440, 900],
];

async function snapshot(page, route) {
	const response = await page.goto("http://127.0.0.1/" + route.replace(/index\.html$/, ""));
	assert.ok(response?.ok(), route);
	await page.addStyleTag({
		content: "*,*::before,*::after{transition:none!important;animation:none!important}",
	});
	await page.evaluate(async () => {
		const time = document.querySelector("#feed-last-updated");
		if (time) time.textContent = "Sat, 01 Jan 2000 00:00:00 GMT";
		await document.fonts.ready;
	});
	await page.evaluate(
		() =>
			new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
	);
	return page.evaluate(() => {
		const nodes = document.querySelectorAll(
			"body *:not(script,style,link,template,path,svg *,noscript)",
		);
		return Array.from(nodes, (e) => {
			const style = getComputedStyle(e),
				rect = e.getBoundingClientRect();
			const text = Array.from(e.childNodes)
				.filter((n) => n.nodeType === 3)
				.map((n) => n.textContent.trim())
				.join("")
				.replace(/\s+/g, " ");
			return [
				e.localName,
				text,
				e.getAttribute("aria-hidden"),
				e.hasAttribute("hidden"),
				style.display,
				style.visibility,
				style.opacity,
				...[rect.x, rect.y, rect.width, rect.height].map((v) => Math.round(v * 10) / 10),
			];
		});
	});
}

let checks = 0,
	differences = 0;
try {
	const pages = await Promise.all(
		roots.map(async (root) => {
			const page = await browser.newPage({ reducedMotion: "reduce", serviceWorkers: "block" });
			await page.route("**/*", async (route) => {
				const u = new URL(route.request().url());
				if (u.origin !== "http://127.0.0.1") return route.abort();
				let file = path.resolve(root, "." + decodeURIComponent(u.pathname));
				if (fs.statSync(file, { throwIfNoEntry: false })?.isDirectory())
					file = path.join(file, "index.html");
				if (!fs.existsSync(file) || !fs.realpathSync(file).startsWith(root + path.sep))
					return route.abort();
				return route.fulfill({ path: file });
			});
			return page;
		}),
	);
	for (const [width, height] of sizes)
		for (const colorScheme of ["light", "dark"]) {
			for (const page of pages) {
				await page.setViewportSize({ width, height });
				await page.emulateMedia({ colorScheme });
			}
			for (const route of routes[0]) {
				const [base, classic] = await Promise.all(pages.map((page) => snapshot(page, route)));
				const i = base.findIndex((row, i) => JSON.stringify(row) !== JSON.stringify(classic[i]));
				checks++;
				if (i !== -1 || base.length !== classic.length) {
					differences++;
					console.error({
						route,
						width,
						colorScheme,
						firstDifference: i < 0 ? base.length : i,
						expected: base.length,
						actual: classic.length,
					});
				}
			}
		}
	console.log({ checks, differences });
	if (differences) process.exitCode = 1;
} finally {
	await browser.close();
}
