import { describe, expect, it } from "bun:test";
import { createApp } from "../src/app";
import { buttonTargets } from "./filter-buttons";

const app = createApp({ publicUrl: "https://tools.test/" });
const html = async (path: string) => (await app.request(path)).text();

/** Every link on the page that leads to a filtered home page, in any language. */
const filterLinks = (page: string) =>
	[...page.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)]
		.map((m) => (m[1] ?? "").replaceAll("&amp;", "&"))
		.filter((h) => /^\/(zh|pt-br|es-ar)?\?/.test(h));

describe("filter steps on the home page", () => {
	it("gives a crawler no filter address to follow from a filtered page", async () => {
		for (const path of [
			"/?kind=tool",
			"/?ring=trial",
			"/?check=offline",
			"/?category=Monorepo+tools",
			"/?group=Monorepos+%26+frameworks&ring=adopt",
			"/?q=docker&kind=tool&sort=stars",
			"/?page=2",
			"/zh?kind=tool&ring=trial",
		]) {
			const page = await html(path);
			expect(filterLinks(page), path).toEqual([]);
			expect(buttonTargets(page).length, path).toBeGreaterThan(5);
		}
	});

	it("offers no sorted filter address, only the welcome search", async () => {
		expect(filterLinks(await html("/?sort=stars"))).toEqual(["/?q=docker"]);
	});

	it("keeps the first filter a link, one filter deep", async () => {
		const links = filterLinks(await html("/"));
		expect(links).toContain("/?kind=tool");
		for (const l of links)
			expect([...new URL(l, "https://tools.test").searchParams]).toHaveLength(
				1,
			);
	});

	it("keeps the other filters when a button adds one, and drops the page", async () => {
		const targets = buttonTargets(
			await html("/?group=Monorepos+%26+frameworks&ring=adopt&page=2"),
		);
		expect(targets).toContain(
			"/?group=Monorepos+%26+frameworks&ring=adopt&check=offline",
		);
	});

	it("answers every address its buttons submit", async () => {
		const targets = buttonTargets(await html("/?check=offline&ring=trial"));
		for (const t of targets) expect((await app.request(t)).status).toBe(200);
	});

	it("links back to the plain page when a step removes the last filter", async () => {
		expect(await html("/?kind=tool")).toContain('<a class="subtab" href="/">');
	});

	it("escapes the search text in the hidden fields", async () => {
		const page = await html("/?q=a%26b%3Dc&kind=tool");
		expect(page).toContain('name="q" value="a&amp;b=c"');
	});

	it("puts no form inside a paragraph, which the browser would close early", async () => {
		for (const path of [
			"/?sort=stars",
			"/?page=2",
			"/?category=Monorepo+tools",
		])
			for (const [, inner] of (await html(path)).matchAll(
				/<p\b[^>]*>(.*?)<\/p>/gs,
			))
				expect(inner, path).not.toContain("<form");
	});

	it("adds no sort to the address that the visitor did not choose", async () => {
		const auto = buttonTargets(await html("/?check=offline&kind=tool"));
		expect(auto).toContain("/?kind=tool&ring=trial&check=offline");
		const chosen = buttonTargets(await html("/?check=offline&sort=stars"));
		expect(chosen).toContain("/?ring=trial&check=offline&sort=stars");
	});
});
