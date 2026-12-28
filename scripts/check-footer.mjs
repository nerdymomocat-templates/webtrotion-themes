/* global document, getComputedStyle, requestAnimationFrame, scrollTo */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import process from "node:process";
import { URL } from "node:url";

const url = new URL(process.argv[2]);
assert.ok(["localhost", "127.0.0.1"].includes(url.hostname), "Use a local article URL");
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
try {
	for (const width of [280, 390, 640, 768, 820, 1024, 1280, 1440]) {
		const page = await browser.newPage({
			viewport: { width, height: 900 },
			colorScheme: width === 390 || width === 640 || width === 1024 ? "dark" : "light",
			reducedMotion: "reduce",
		});
		await page.goto(url.href);
		await page.locator("#to-top-btn").waitFor({ state: "attached", timeout: 5000 });
		const problems = await page.evaluate(async () => {
			const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
			const bottom = () => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
			bottom();
			await document.fonts.ready;
			await Promise.all([...document.querySelectorAll("#main-footer img")].map((img) => img.decode()));
			await frame();
			await frame();
			await Promise.allSettled(document.getAnimations().filter((animation) =>
				animation.effect?.getComputedTiming().endTime < 1000,
			).map((animation) => animation.finished));
			let stable = 0;
			let last;
			for (let frameIndex = 0; frameIndex < 120 && stable < 6; frameIndex++) {
				bottom();
				await frame();
				const top = document.querySelector("#main-footer").getBoundingClientRect().top;
				stable = top === last ? stable + 1 : 0;
				last = top;
			}
			const problems = [];
			if (stable < 6) problems.push("Footer did not settle");
			const visible = (element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
			const controls = [...document.querySelectorAll("#to-top-btn, #show-bottom-toc, .copy-floating-btn")]
				.filter((el) => visible(el) && getComputedStyle(el).position === "fixed");
			const links = [...document.querySelectorAll("#main-footer a")].filter(visible);
			if (!links.length) problems.push("Missing footer links");
			for (const [index, control] of controls.entries()) {
				const a = control.getBoundingClientRect();
				for (const target of [...links, ...controls.slice(index + 1)]) {
					const b = target.getBoundingClientRect();
					if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) {
						problems.push(`${control.id || control.className} overlaps ${target.id || target.href || target.className}`);
					}
				}
			}
			for (const link of links) {
				const box = link.getBoundingClientRect();
				if (!link.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))) {
					const blocker = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
					problems.push(`Cannot reach ${link.href} at ${box.y}, blocked by ${blocker?.tagName ?? "viewport edge"}`);
				}
			}
			return problems;
		});
		assert.deepEqual(problems, [], `Footer at ${width}px: ${problems.join(", ")}`);
		await page.close();
	}
} finally {
	await browser.close();
}
