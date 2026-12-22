import { describe, expect, it } from "bun:test";
import { createApp } from "../src/app";
import { ASSETS } from "../src/assets.generated";
import { ENTRIES } from "../src/catalog";
import { ICONS as DELIVERED } from "../src/icons.generated";
import { esc, ICONS } from "../src/seo";
import { SITE } from "../src/site";

const app = createApp({
	publicUrl: "https://tool.test/",
	builtAt: new Date("2026-10-28"),
});
const page = async (path: string) => (await app.request(path)).text();
const attr = (html: string, re: RegExp) => html.match(re)?.[1];

describe("site.ts", () => {
	it("keeps the tagline and description at lengths search results show whole", () => {
		expect(SITE.tagline.length).toBeLessThanOrEqual(60);
		expect(SITE.description.length).toBeGreaterThanOrEqual(110);
		expect(SITE.description.length).toBeLessThanOrEqual(160);
		expect(SITE.url).toMatch(/^https:\/\/.+\/$/);
	});

	it("ships every icon the head and the manifest link to, at its size", () => {
		const size = (name: string) => {
			const png = Buffer.from(ASSETS[name].base64, "base64");
			return [png.readUInt32BE(16), png.readUInt32BE(20)];
		};
		for (const name of Object.values(ICONS)) expect(ASSETS[name]).toBeDefined();
		expect(size(ICONS.og)).toEqual([1200, 630]);
		expect(size(ICONS.apple)).toEqual([180, 180]);
		expect(size(ICONS.maskable)).toEqual([512, 512]);
	});
});

describe.each(["/", "/about", "/publish", "/listing/readme-score"])(
	"the head of %s",
	(path) => {
		it("has one title, a description, a canonical link and a social card", async () => {
			const html = await page(path);
			expect(html.match(/<title>/g)).toHaveLength(1);
			expect(html.match(/<h1[ >]/g)).toHaveLength(1);
			const description = attr(
				html,
				/<meta name="description" content="([^"]+)"/,
			);
			expect(description?.length).toBeGreaterThan(50);
			expect(description?.length).toBeLessThanOrEqual(160);
			expect(attr(html, /<link rel="canonical" href="([^"]+)"/)).toBe(
				`https://tool.test${path}`,
			);
			expect(attr(html, /<meta property="og:image" content="([^"]+)"/)).toBe(
				"https://tool.test/og.png",
			);
			expect(html).toContain(
				'<meta name="twitter:card" content="summary_large_image">',
			);
			expect(html).toContain('<html lang="en">');
			expect(html).toContain('rel="manifest"');
			expect(html).toContain('content="index,follow');
		});

		it("has JSON-LD that parses, with the site, its publisher and the app", async () => {
			const json = attr(
				await page(path),
				/<script type="application\/ld\+json">(.+?)<\/script>/s,
			);
			const ld = JSON.parse(json as string) as {
				"@graph": { "@type": string }[];
			};
			const types = ld["@graph"].map((n) => n["@type"]);
			expect(types).toEqual(
				expect.arrayContaining(["WebSite", "Organization", "WebApplication"]),
			);
			if (path === "/about") expect(types).toContain("FAQPage");
			if (path !== "/") expect(types).toContain("BreadcrumbList");
		});
	},
);

describe("files for crawlers", () => {
	it("sends a crawler on a filter URL back to the plain page, and lets people and their assistants filter", async () => {
		const as = (ua: string) =>
			app.request("/?kind=tool&sort=new", { headers: { "user-agent": ua } });
		for (const ua of [
			"Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Amazonbot/0.1; +https://developer.amazon.com/support/amazonbot) Chrome/119.0.6045.214 Safari/537.36",
			"Mozilla/5.0 (compatible; MJ12bot/v1.4.8; http://mj12bot.com/)",
			"Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.4; +https://openai.com/gptbot)",
		]) {
			const res = await as(ua);
			expect(res.status).toBe(301);
			expect(res.headers.get("location")).toBe("https://tool.test/");
		}
		expect(
			(
				await as(
					"Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/130 Safari/537.36",
				)
			).status,
		).toBe(200);
		expect(
			(
				await as(
					"Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
				)
			).status,
		).toBe(200);
		expect((await as("Claude-User")).status).toBe(200);
		// a crawler on a plain page is served as before
		expect(
			(await app.request("/", { headers: { "user-agent": "Amazonbot/0.1" } }))
				.status,
		).toBe(200);
	});

	it("robots.txt names the AI answer crawlers, keeps out the API and points at the sitemap", async () => {
		const robots = await page("/robots.txt");
		expect(robots).toContain("User-agent: OAI-SearchBot");
		expect(robots).toContain("User-agent: Claude-SearchBot");
		expect(robots).toContain("Disallow: /api/");
		expect(robots).toContain("Sitemap: https://tool.test/sitemap.xml");
	});

	it.each(["/sitemap.xml", "/robots.txt", "/llms.txt"])(
		"sets a public cache lifetime for %s only with a fixed public URL",
		async (path) => {
			const fixed = await app.request(path);
			expect(fixed.headers.get("cache-control")).toBe(
				"public, max-age=3600, s-maxage=3600",
			);
			const dynamic = await createApp().request(path);
			expect(dynamic.headers.get("cache-control")).toBeNull();
		},
	);

	it("robots.txt keeps every crawler out of the filter URLs, which are endless (GPTBot used up the Workers limit)", async () => {
		const robots = await page("/robots.txt");
		// the answer crawlers' group and the default group both carry it, and / stays open
		expect(robots.match(/Disallow: \/\*\?/g)).toHaveLength(2);
		// and the home page's filters again without a wildcard, for parsers that do not read `*`
		expect(robots.match(/Disallow: \/\?\n/g)).toHaveLength(2);
		expect(robots).toContain("Allow: /");
	});

	it("a filtered view says noindex, nofollow; a plain page does not", async () => {
		const filtered = await app.request(
			"/?category=Security&check=agent-ready&sort=stars&mcp=1",
		);
		expect(filtered.status).toBe(200);
		expect(filtered.headers.get("x-robots-tag")).toBe("noindex, nofollow");
		const plain = await app.request("/");
		expect(plain.headers.get("x-robots-tag")).toBeNull();
		const listing = await app.request("/listing/readme-score");
		expect(listing.headers.get("x-robots-tag")).toBeNull();
	});

	it("sitemap.xml lists the home page, about, publish and every listing, once per language", async () => {
		const res = await app.request("/sitemap.xml");
		expect(res.headers.get("content-type")).toContain("application/xml");
		const xml = await res.text();
		expect(xml).toContain(
			"<loc>https://tool.test/</loc><lastmod>2026-10-28</lastmod>",
		);
		expect(xml).toContain("<loc>https://tool.test/about</loc>");
		expect(xml).toContain("<loc>https://tool.test/listing/readme-score</loc>");
		// 8 pages that are English only, and 3 + every listing in each of the 4 languages.
		expect(xml.match(/<url>/g)).toHaveLength(8 + 4 * (3 + ENTRIES.length));
	});

	it("llms.txt, the manifest and security.txt", async () => {
		expect(await page("/llms.txt")).toStartWith(`# ${SITE.name}\n\n> `);
		const manifest = JSON.parse(await page("/site.webmanifest")) as {
			icons: { purpose?: string }[];
		};
		expect(manifest.icons.some((i) => i.purpose === "maskable")).toBe(true);
		const security = await page("/.well-known/security.txt");
		expect(security).toContain("Contact: https://");
		expect(security).toMatch(/Expires: \d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ/);
	});

	it("serves the MCP Server Card at both well-known paths, identical", async () => {
		const paths = [
			"/.well-known/mcp-server-card.json",
			"/.well-known/mcp/server-card.json",
		];
		const bodies: string[] = [];
		for (const path of paths) {
			const res = await app.request(path);
			expect(res.status).toBe(200);
			expect(res.headers.get("content-type")).toBe(
				"application/json; charset=utf-8",
			);
			expect(res.headers.get("access-control-allow-origin")).toBe("*");
			expect(res.headers.get("cache-control")).toBe("public, max-age=3600");
			const text = await res.text();
			bodies.push(text);
			const card = JSON.parse(text) as {
				$schema: string;
				name: string;
				title: string;
				description: string;
				websiteUrl: string;
				remotes: { type: string; url: string }[];
			};
			expect(card.$schema).toBe(
				"https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
			);
			expect(card.name).toBe("si.flisk/tools");
			// the Server Card schema: description 1-100 characters, title at most 100
			expect(card.description.length).toBeGreaterThanOrEqual(1);
			expect(card.description.length).toBeLessThanOrEqual(100);
			expect(card.title.length).toBeLessThanOrEqual(100);
			expect(card.websiteUrl).toBe("https://tool.test/");
			expect(card.remotes[0]).toEqual({
				type: "streamable-http",
				url: "https://tool.test/mcp",
			});
			const head = await app.request(path, { method: "HEAD" });
			expect(head.status).toBe(200);
			expect(head.headers.get("content-type")).toBe(
				"application/json; charset=utf-8",
			);
		}
		expect(bodies[0]).toBe(bodies[1]);
	});

	it("serves the icons with their types and a long cache", async () => {
		const res = await app.request("/og.png");
		expect(res.headers.get("content-type")).toBe("image/png");
		expect(res.headers.get("cache-control")).toContain("max-age");
		expect(
			(await app.request("/favicon.ico")).headers.get("content-type"),
		).toBe("image/x-icon");
	});

	it("keeps the not-found page out of the index and answers 404", async () => {
		const res = await app.request("/nope/nothing-here");
		expect(res.status).toBe(404);
		expect(await res.text()).toContain(
			'<meta name="robots" content="noindex">',
		);
	});
});

describe("search text in the page", () => {
	it("escapes every character that could end a text node or a quoted attribute", () => {
		expect(esc(`<a href="x">&'é中</a>`)).toBe(
			"&lt;a href=&quot;x&quot;&gt;&amp;&#39;é中&lt;/a&gt;",
		);
	});

	it("shows a search term back as text only", async () => {
		const html = await page("/?q=%22%3E%3Cscript%3Ex%3C%2Fscript%3E%26%C3%A9");
		expect(html).not.toContain("<script>x");
		expect(html).toContain('value="scriptx/script&amp;é"');
	});
});

describe("icons", () => {
	it("serves the icon files that flisk-sh/flisk-emoji delivers, and no others", () => {
		const { "og.png": _share, ...icons } = ASSETS;
		expect(icons).toEqual(DELIVERED);
		expect(Object.keys(DELIVERED).length).toBe(6);
	});
});
