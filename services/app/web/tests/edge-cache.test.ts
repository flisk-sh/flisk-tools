import { describe, expect, it } from "bun:test";
import { createApp } from "../src/app";
import { type EdgeCache, withEdgeCache } from "../src/edge-cache";
import { withSecurityHeaders } from "../src/security-headers";

function memoryCache() {
	const m = new Map<string, Response>();
	const cache: EdgeCache = {
		match: async (r) => m.get(r.url)?.clone(),
		put: async (r, res) => void m.set(r.url, res),
	};
	return { m, cache };
}
const page = (status = 200, type = "text/html; charset=UTF-8") => {
	let renders = 0;
	return {
		count: () => renders,
		render: async () => {
			renders++;
			return new Response(`<p>${renders}</p>`, {
				status,
				headers: { "content-type": type },
			});
		},
	};
};
const run = async (
	url: string,
	p: { render: (request: Request) => Response | Promise<Response> },
	cache: EdgeCache,
	options: { method?: string; headers?: Record<string, string> } = {},
) => {
	const waits: Promise<unknown>[] = [];
	const res = await withEdgeCache(
		new Request(url, {
			method: options.method ?? "GET",
			headers: options.headers,
		}),
		p.render,
		cache,
		(w) => waits.push(w),
	);
	await Promise.all(waits);
	return res;
};

describe("edge cache for HTML pages", () => {
	it("renders a page once and serves the copy after, per URL", async () => {
		const { cache } = memoryCache();
		const p = page();
		expect(await (await run("https://t.test/", p, cache)).text()).toBe(
			"<p>1</p>",
		);
		const again = await run("https://t.test/", p, cache);
		expect(await again.text()).toBe("<p>1</p>");
		expect(again.headers.get("cache-control")).toBe(
			"public, max-age=300, s-maxage=600",
		);
		await run("https://t.test/about", p, cache);
		expect(p.count()).toBe(2);
		// anonymous search and filter views are cached per URL
		expect(
			await (await run("https://t.test/?kind=tool", p, cache)).text(),
		).toBe("<p>3</p>");
		const hit = await run("https://t.test/?kind=tool", p, cache);
		expect(await hit.text()).toBe("<p>3</p>");
		expect(hit.headers.get("cache-control")).toBe(
			"public, max-age=300, s-maxage=600",
		);
		expect(p.count()).toBe(3);
	});

	it("caches repeated anonymous searches while preserving crawler redirects and cookie bypass", async () => {
		const { cache } = memoryCache();
		const app = createApp({ publicUrl: "https://tools.flisk.si/" });
		let renders = 0;
		const workerRequest = async (
			url: string,
			headers?: Record<string, string>,
		) => {
			const waits: Promise<unknown>[] = [];
			const res = await withEdgeCache(
				new Request(url, { headers }),
				(req) => {
					renders++;
					return app.fetch(req);
				},
				cache,
				(w) => waits.push(w),
			).then(withSecurityHeaders);
			await Promise.all(waits);
			return res;
		};

		// Cookie-bearing request goes first: bypasses cache read and write
		const authed = await workerRequest("https://tools.flisk.si/?q=docker", {
			cookie: "session=abc",
		});
		expect(authed.status).toBe(200);
		expect(authed.headers.get("cache-control")).toBe(
			"private, max-age=0, no-store",
		);
		expect(renders).toBe(1);

		// First anonymous request misses cache and populates it
		const firstAnon = await workerRequest("https://tools.flisk.si/?q=docker");
		expect(firstAnon.status).toBe(200);
		expect(firstAnon.headers.get("x-robots-tag")).toBe("noindex, nofollow");
		expect(renders).toBe(2);

		// Second anonymous request hits cache without invoking the app
		const secondAnon = await workerRequest("https://tools.flisk.si/?q=docker");
		expect(secondAnon.status).toBe(200);
		expect(secondAnon.headers.get("cache-control")).toBe(
			"public, max-age=300, s-maxage=600",
		);
		expect(secondAnon.headers.get("x-robots-tag")).toBe("noindex, nofollow");
		expect(secondAnon.headers.get("strict-transport-security")).toBe(
			"max-age=31536000; includeSubDomains",
		);
		expect(await secondAnon.text()).toBe(await firstAnon.text());
		expect(renders).toBe(2);

		// Cookie-bearing request after cache population still bypasses cache
		const authedAgain = await workerRequest(
			"https://tools.flisk.si/?q=docker",
			{
				cookie: "session=abc",
			},
		);
		expect(authedAgain.status).toBe(200);
		expect(authedAgain.headers.get("cache-control")).toBe(
			"private, max-age=0, no-store",
		);
		expect(renders).toBe(3);

		// Crawlers on an already-cached search URL still reach the app and get 301
		for (const ua of [
			"Mozilla/5.0 (compatible; Amazonbot/0.1)",
			"Mozilla/5.0 (compatible; MJ12bot/v1.4.8; http://mj12bot.com/)",
			"GPTBot/1.4",
		]) {
			const bot = await workerRequest("https://tools.flisk.si/?q=docker", {
				"user-agent": ua,
			});
			expect(bot.status).toBe(301);
			expect(bot.headers.get("location")).toBe("https://tools.flisk.si/");
		}
		expect(renders).toBe(6);

		// User-triggered AI fetches (ChatGPT-User, Claude-User) are served 200 and use cache
		const chatGptUser = await workerRequest(
			"https://tools.flisk.si/?q=docker",
			{ "user-agent": "ChatGPT-User/1.0" },
		);
		expect(chatGptUser.status).toBe(200);
		expect(renders).toBe(6);
	});

	it("puts its own cache-control on a hit, not the zone's 4-hour browser TTL", async () => {
		const cache: EdgeCache = {
			match: async () =>
				new Response("<p>old</p>", {
					headers: {
						"content-type": "text/html",
						"cache-control": "public, max-age=14400",
					},
				}),
			put: async () => {},
		};
		const res = await run("https://t.test/", page(), cache);
		expect(res.headers.get("cache-control")).toBe(
			"public, max-age=300, s-maxage=600",
		);
	});

	it("never caches the API, MCP, errors, non-HTML, non-GET or private responses", async () => {
		const { m, cache } = memoryCache();
		for (const path of [
			"/api/tools",
			"/api/tools?q=readme",
			"/mcp",
			"/health",
			"/umux?c=7&e=7",
		])
			await run(`https://t.test${path}`, page(), cache);
		// A 404 HTML page is cached on purpose, for a minute: see "crawler traffic" below.
		await run("https://t.test/other.txt", page(200, "text/plain"), cache);
		await run("https://t.test/robots.txt", page(200, "text/plain"), cache);
		await run("https://t.test/", page(), cache, { method: "POST" });
		await withEdgeCache(
			new Request("https://t.test/?q=secret"),
			async () =>
				new Response("<p>private</p>", {
					headers: {
						"content-type": "text/html",
						"cache-control": "private, max-age=0, no-store",
					},
				}),
			cache,
			() => {},
		);
		expect(m.size).toBe(0);
	});

	it("gives a cacheable page a content ETag", async () => {
		const { cache } = memoryCache();
		const p = page();
		const res = await run("https://t.test/", p, cache);
		const etag = res.headers.get("etag");
		expect(etag).toBeTruthy();
		expect(etag).toMatch(/^"/);
		// A different body gets a different ETag, so a deploy reaches users.
		const other = await run("https://t.test/about", p, cache);
		expect(other.headers.get("etag")).not.toBe(etag);
	});

	it("answers a matching If-None-Match with 304 and an empty body", async () => {
		const { cache } = memoryCache();
		const p = page();
		const first = await run("https://t.test/", p, cache);
		const etag = first.headers.get("etag") as string;
		const res = await withEdgeCache(
			new Request("https://t.test/", { headers: { "if-none-match": etag } }),
			p.render,
			cache,
			() => {},
		);
		expect(res.status).toBe(304);
		expect(await res.text()).toBe("");
		expect(res.headers.get("etag")).toBe(etag);
		expect(res.headers.get("cache-control")).toBe(
			"public, max-age=300, s-maxage=600",
		);
	});
	it.each(["/sitemap.xml", "/robots.txt", "/llms.txt"])(
		"serves %s from the edge after the first render",
		async (path) => {
			const { m, cache } = memoryCache();
			const app = createApp({ publicUrl: "https://t.test/" });
			let renders = 0;
			const p = {
				render: (request: Request) => {
					renders++;
					return app.fetch(request);
				},
			};
			const url = `https://t.test${path}`;
			const first = await run(url, p, cache);
			const cached = m.get(url);
			expect(cached).toBeDefined();
			cached?.headers.set("cache-control", "public, max-age=14400");
			const next = await run(url, p, cache);
			expect(next.headers.get("cache-control")).toBe(
				"public, max-age=3600, s-maxage=3600",
			);
			expect(await next.text()).toBe(await first.text());
			expect(renders).toBe(1);
		},
	);

	it("still answers when the cache is missing or failing", async () => {
		const p = page();
		expect(
			(await run("https://t.test/", p, undefined as unknown as EdgeCache))
				.status,
		).toBe(200);
		const broken: EdgeCache = {
			match: () => Promise.reject(new Error("x")),
			put: () => Promise.reject(new Error("y")),
		};
		expect((await run("https://t.test/", p, broken)).status).toBe(200);
	});
});

describe("crawler traffic", () => {
	it("lets Cloudflare's own cookies through to the cache, app sessions still bypass", async () => {
		const { cache } = memoryCache();
		const p = page();
		// A crawler that passed the bot challenge carries cf_clearance on every request.
		await run("https://t.test/listing/citable", p, cache, {
			headers: { cookie: "cf_clearance=abc; __cf_bm=def" },
		});
		const hit = await run("https://t.test/listing/citable", p, cache, {
			headers: { cookie: "cf_clearance=abc" },
		});
		expect(p.count()).toBe(1);
		expect(hit.headers.get("cache-control")).toBe(
			"public, max-age=300, s-maxage=600",
		);
		// An app session (anything not a Cloudflare cookie) still bypasses.
		const p2 = page();
		await run("https://t.test/listing/citable", p2, cache, {
			headers: { cookie: "session=abc" },
		});
		await run("https://t.test/listing/citable", p2, cache, {
			headers: { cookie: "session=abc" },
		});
		expect(p2.count()).toBe(2);
	});

	it("caches the 404 page for a guessed listing id", async () => {
		const { cache } = memoryCache();
		const p = page(404);
		const first = await run("https://t.test/listing/asdf", p, cache);
		expect(first.status).toBe(404);
		expect(first.headers.get("cache-control")).toBe(
			"public, max-age=60, s-maxage=60",
		);
		const again = await run("https://t.test/listing/asdf", p, cache);
		expect(again.status).toBe(404);
		expect(p.count()).toBe(1);
	});
});
