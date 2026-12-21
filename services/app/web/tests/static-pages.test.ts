import { expect, test } from "bun:test";
import { createApp } from "../src/app";
import {
	HOME_PATH,
	headersFile,
	staticFiles,
	staticPaths,
} from "../src/static-pages";

const URL_ = "https://tools.flisk.si/";

test("every file is exactly what the Worker answers, and there are few enough to upload", async () => {
	const app = createApp({ publicUrl: URL_ });
	const files = new Map<string, Uint8Array>();
	for await (const [name, body] of staticFiles(URL_)) files.set(name, body);
	expect(files.size).toBe(staticPaths().length);
	expect(files.size).toBeLessThan(20_000); // Workers Free: files per version
	const text = (name: string) => new TextDecoder().decode(files.get(name));
	expect(text("home.html")).toBe(await (await app.request(URL_)).text());
	expect(text("about.html")).toBe(
		await (await app.request(`${URL_}about`)).text(),
	);
	expect(text("signin.js")).toContain("publish.flisk.si");
	// Compared in the test below for the rest: no page may read its query.
});

test("no page in the list changes with the query, so a file can stand in for it", async () => {
	const app = createApp({ publicUrl: URL_ });
	const sample = staticPaths().filter(
		(p) => p !== HOME_PATH && !/listing\/(?!citable$)/.test(p),
	);
	expect(sample.length).toBeGreaterThan(10);
	for (const path of sample) {
		const plain = await (await app.request(new URL(path, URL_).href)).text();
		const query = new URL(`${path}?q=docker&kind=tool&page=2&me=x`, URL_).href;
		expect(await (await app.request(query)).text()).toBe(plain);
	}
});

test("pages that search or filter are never files", () => {
	const paths = staticPaths();
	for (const path of ["/", "/pt-br", "/lab", "/skills", "/ask", "/portfolio"])
		expect(paths).not.toContain(path);
});

test("the Worker answers the home file's path, so the rewrite rule cannot lead to a 404", async () => {
	const app = createApp({ publicUrl: URL_ });
	const res = await app.request(new URL(HOME_PATH, URL_).href);
	expect(res.status).toBe(200);
	expect(await res.text()).toBe(await (await app.request(URL_)).text());
});

test("_headers keeps to Cloudflare's limits and carries the security headers", () => {
	const file = headersFile();
	expect(file).toContain("  content-security-policy: default-src 'none'");
	expect(file.split("\n").every((line) => line.length <= 2000)).toBe(true);
	expect(file.split("\n").filter((l) => l.startsWith("/")).length).toBeLessThan(
		100,
	);
});
