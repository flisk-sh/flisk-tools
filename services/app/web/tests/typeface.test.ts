import { expect, test } from "bun:test";
import { createApp } from "../src/app";
import { ENTRIES } from "../src/catalog";
import { FONTS_STYLESHEET } from "../src/pages";
import { headersFile, staticFiles } from "../src/static-pages";

const URL_ = "https://tools.flisk.si/";
const SHEET = "https://flisk.si/assets/fonts/flisk-sans.css?v=1";
const OLD_FONT =
	/satoshi|fontshare|jetbrains|fonts\.googleapis|fonts\.gstatic|DM Sans/i;

function directive(csp: string, name: string): string {
	return (
		csp
			.split(";")
			.map((d) => d.trim())
			.find((d) => d.startsWith(`${name} `)) ?? ""
	);
}

test("the stylesheet constant is the shared Flisk Sans file", () => {
	expect(FONTS_STYLESHEET).toBe(SHEET);
});

test("every kind of page links Flisk Sans once, sets its text in it, and names no old font", async () => {
	const app = createApp({ publicUrl: URL_ });
	const paths = [
		"/", // browse
		"/about",
		"/publish",
		"/rate",
		"/lab",
		"/radar",
		"/compass",
		"/journeys",
		"/roles",
		"/skills",
		"/ask",
		"/portfolio",
		`/listing/${ENTRIES[0]?.id}`,
		"/es-ar/about",
		"/pt-br",
		"/zh/about",
		"/no-such-page", // the 404 page
	];
	for (const path of paths) {
		const res = await app.request(new URL(path, URL_).href);
		expect([200, 404]).toContain(res.status);
		const html = await res.text();
		const sheets = html.match(/<link[^>]+rel="stylesheet"[^>]*>/g) ?? [];
		expect(sheets, path).toEqual([`<link rel="stylesheet" href="${SHEET}">`]);
		expect(html, path).toContain('"Flisk Sans"');
		expect(html, path).not.toMatch(OLD_FONT);
		// the 404 page has no footer; every other page says where the typeface comes from
		if (res.status === 200)
			expect(html, path).toContain("raw.githubusercontent.com");
		const csp = res.headers.get("content-security-policy") ?? "";
		expect(directive(csp, "style-src"), path).toContain("https://flisk.si");
		expect(directive(csp, "font-src"), path).toBe(
			"font-src https://raw.githubusercontent.com",
		);
		expect(csp, path).not.toMatch(OLD_FONT);
	}
});

test("the footer says Flisk Sans loads from GitHub, which receives the visitor's IP address", async () => {
	const app = createApp({ publicUrl: URL_ });
	const html = await (await app.request(URL_)).text();
	expect(html).toContain("Flisk Sans");
	expect(html).toMatch(/GitHub \(raw\.githubusercontent\.com\)[^.]*IP address/);
});

test("the static files and their _headers carry the same typeface and policy", async () => {
	const headers = headersFile();
	expect(headers).toMatch(/style-src 'unsafe-inline' https:\/\/flisk\.si/);
	expect(headers).toContain("font-src https://raw.githubusercontent.com");
	expect(headers).not.toMatch(OLD_FONT);
	let pages = 0;
	for await (const [name, body] of staticFiles(URL_)) {
		if (!name.endsWith(".html")) continue;
		pages++;
		const html = new TextDecoder().decode(body);
		expect(html, name).toContain(`<link rel="stylesheet" href="${SHEET}">`);
		expect(html, name).not.toMatch(OLD_FONT);
	}
	expect(pages).toBeGreaterThan(0);
});
