import { describe, expect, it } from "bun:test";
import { createApp } from "../src/app";
import {
	ENTRIES,
	findEntry,
	groups,
	mcpCommand,
	PAGE_SIZE,
	problem,
	rank,
	search,
} from "../src/catalog";
import { PUBLISH_JS, SIGNIN_JS } from "../src/client";
import { RateLimiter, TtlCache } from "../src/guard";

const app = createApp({ publicUrl: "https://tool.test/" });
const rpc = (a: ReturnType<typeof createApp>, body: unknown) =>
	a.request("/mcp", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(body),
	});

describe("catalog", () => {
	it("is large, with Flisk's own apps, roadmap tools and agent skills", () => {
		expect(ENTRIES.length).toBeGreaterThan(500);
		for (const kind of ["app", "tool", "skill"])
			expect(ENTRIES.some((e) => e.kind === kind)).toBe(true);
		expect(findEntry("readme-score")?.official).toBe(true);
	});

	it("lists official entries first, then by stars", () => {
		expect(ENTRIES[0].official).toBe(true);
		const rest = ENTRIES.filter((e) => !e.official);
		for (let i = 1; i < rest.length; i++)
			expect(rest[i - 1].stars ?? 0).toBeGreaterThanOrEqual(rest[i].stars ?? 0);
	});

	it("searches by every word, filters by kind and group, and pages", () => {
		const r = search({ q: "docker compose" });
		expect(r.total).toBeGreaterThan(0);
		// Relevance, not popularity: the tool with that name comes first, however many stars others have.
		expect(r.items[0].id).toBe("docker-compose");
		expect(
			search({ kind: "skill" }).items.every((e) => e.kind === "skill"),
		).toBe(true);
		expect(search({}).items).toHaveLength(PAGE_SIZE);
		expect(search({ page: 9999 }).page).toBe(search({}).pages);
		expect(search({ q: "zzzz-no-such-thing" }).total).toBe(0);
		expect(search({ q: "asdfgh" }).total).toBe(0);
		expect(groups("skill")[0].name).toBe("Agent skills");
	});
});

describe("search", () => {
	const top = (q: string, n = 3) =>
		search({ q })
			.items.slice(0, n)
			.map((e) => e.id);

	it("forgives a typo and knows k8s means Kubernetes", () => {
		expect(top("kubernets")).toContain("kubernetes");
		expect(top("k8s", 5)).toContain("kubernetes");
	});

	it("matches some of the words, best match first", () => {
		expect(search({ q: "browser automation", mcp: true }).items[0].id).toBe(
			"playwright-mcp",
		);
		expect(top("claude code")[0]).toBe("claude-code");
	});

	it("searches the roadmap's checks, like works offline with no account", () => {
		const r = search({ q: "offline no account" });
		expect(r.total).toBeGreaterThan(0);
		expect(r.items[0].dx).toContain("offline");
	});

	it("returns nothing for a query that matches nothing real", () => {
		expect(search({ q: "zzzz-no-such-thing" }).total).toBe(0);
	});

	it("caps queries at 8 content words while preserving ranking for shorter queries", () => {
		const q7 = "docker kubernetes postgres redis nginx terraform ansible";
		const q8 = `${q7} prometheus`;
		const q9 = `${q8} grafana`;
		const q21 =
			"docker kubernetes postgres redis nginx terraform ansible prometheus grafana loki tempo mimir alertmanager jaeger opentelemetry envoy istio linkerd cilium falco trivy";

		const r7 = rank({ q: q7 }).map((e) => e.id);
		const r8 = rank({ q: q8 }).map((e) => e.id);
		const r9 = rank({ q: q9 }).map((e) => e.id);
		const r21 = rank({ q: q21 }).map((e) => e.id);

		// 8th word still participates in ranking (shorter queries <= 8 words are unchanged)
		expect(r7).not.toEqual(r8);
		expect(r8.slice(0, 5)).toEqual([
			"docker-desktop",
			"ansible",
			"prometheus",
			"terraform",
			"docker-compose",
		]);
		// Words beyond the 8th are ignored
		expect(r9).toEqual(r8);
		expect(r21).toEqual(r8);

		// Stop words and easy-modifier words are filtered before applying the 8-word cap
		const withStopAndEasy = rank({
			q: `the best easy tool for ${q9}`,
		}).map((e) => e.id);
		const exactEasy8 = rank({ q: `easy ${q8}` }).map((e) => e.id);
		expect(withStopAndEasy).toEqual(exactEasy8);
	});
});

describe("pages", () => {
	it("redirects the trailing slash on about to its canonical path", async () => {
		const about = await app.request("/about/");
		expect(about.status).toBe(301);
		expect(about.headers.get("location")).toBe("https://tool.test/about");

		const aboutWithQuery = await app.request("/about/?x=1");
		expect(aboutWithQuery.status).toBe(301);
		expect(aboutWithQuery.headers.get("location")).toBe(
			"https://tool.test/about?x=1",
		);

		const odd = await app.request("/about/?a%20b=c%26d&e=%C3%A9");
		expect(odd.headers.get("location")).toBe(
			"https://tool.test/about?a%20b=c%26d&e=%C3%A9",
		);
		const evil = await app.request("/about/?next=https://evil.test/");
		expect(evil.headers.get("location")).toBe(
			"https://tool.test/about?next=https%3A%2F%2Fevil.test%2F",
		);

		expect((await app.request("/")).status).toBe(200);
	});

	it("serves the home page with a policy that allows only this site's scripts", async () => {
		const res = await app.request("/");
		expect(res.status).toBe(200);
		const csp = res.headers.get("content-security-policy") ?? "";
		expect(csp).toContain("default-src 'none'");
		expect(csp).toContain(
			"script-src 'self' https://flisk.si https://flisk.sh",
		);
		expect(csp).toContain("https://analytics.flisk.si");
		expect(csp).not.toContain("unsafe-eval");
		// visits are counted by a cookieless script and beacon, so the policy lets both through
		expect(csp).toContain(
			"script-src 'self' https://flisk.si https://flisk.sh",
		);
		expect(csp).toContain(
			"connect-src https://publish.flisk.si https://analytics.flisk.si",
		);
		const html = await res.text();
		expect(html).toContain(
			'<script defer data-domain="tools.flisk.si" src="https://flisk.sh/a.js"></script><script src="https://flisk.si/assets/bar.js" data-product="Tools" data-icon="flisk-tools" data-accent="#22c55e" data-siblings="Cilytics,Ranker" data-text="Run small web and GitHub tools on your own GitHub, free." defer></script>',
		);
		expect(html).toContain("README Score");
		expect(html).toContain('<script src="/signin.js" defer>');
		expect(html).not.toMatch(/<script(?![^>]*(src=|application\/ld\+json))/);
	});

	it("searches from the address, and keeps filtered pages out of the index", async () => {
		const html = await (await app.request("/?q=review&kind=skill")).text();
		expect(html).toContain('<meta name="robots" content="noindex">');
		expect(html).toContain("results for “review”");
		const none = await (await app.request("/?q=zzzz-no-such-thing")).text();
		expect(none).toContain("Nothing matches");
		const home = await (await app.request("/")).text();
		expect(home).toContain('content="index,follow');
	});

	it("escapes what you search for", async () => {
		const html = await (
			await app.request("/?q=%3Cscript%3Ealert(1)%3C/script%3E")
		).text();
		expect(html).not.toContain("<script>alert");
	});

	it("marks anonymous search pages cacheable and cookie-bearing searches private", async () => {
		const anon = await app.request("/?q=docker");
		expect(anon.status).toBe(200);
		expect(anon.headers.get("cache-control")).toBe(
			"public, max-age=300, s-maxage=600",
		);
		const authed = await app.request("/?q=docker", {
			headers: { cookie: "session=abc" },
		});
		expect(authed.status).toBe(200);
		expect(authed.headers.get("cache-control")).toBe(
			"private, max-age=0, no-store",
		);
	});

	it("gives each listing a page that opens where it lives, and 404s an unknown one", async () => {
		const html = await (await app.request("/listing/citable")).text();
		expect(html).toContain('href="https://citable.flisk.si"');
		expect(html).toContain("(Flisk)");
		expect((await app.request("/listing/nope")).status).toBe(404);
	});

	it("keeps missing pages lightweight, crawl-safe and linked to home", async () => {
		for (const path of ["/nope-xyz", "/listing/nope"]) {
			const response = await app.request(path);
			expect(response.status).toBe(404);
			const html = await response.text();
			expect(new TextEncoder().encode(html).byteLength).toBeLessThan(4096);
			expect(html).toContain('<meta name="robots" content="noindex">');
			expect(html).toContain('href="/"');
			expect(html).not.toMatch(/data:image\//i);
		}

		const local = createApp();
		const prefixed = await local.request("http://api.tool.localhost/nope", {
			headers: { "x-forwarded-prefix": "/api/web" },
		});
		expect(prefixed.status).toBe(404);
		expect(await prefixed.text()).toContain('href="/api/web/"');
	});

	it("has a publish page whose form points at this repository", async () => {
		const html = await (await app.request("/publish")).text();
		expect(html).toContain(
			'data-repo="https://github.com/flisk-sh/flisk-tools"',
		);
		expect(html).toContain('<script src="/publish.js" defer>');
	});

	it("builds links under the prefix a proxy stripped, and ignores a hostile one", async () => {
		const local = createApp();
		const html = await (
			await local.request("http://api.tool.localhost/", {
				headers: { "x-forwarded-prefix": "/api/web" },
			})
		).text();
		expect(html).toContain('href="/api/web/publish"');
		expect(html).toContain(
			'<link rel="canonical" href="http://api.tool.localhost/api/web/">',
		);
		const evil = await (
			await local.request("http://api.tool.localhost/", {
				headers: { "x-forwarded-prefix": "//evil.example" },
			})
		).text();
		expect(evil).not.toContain("evil.example");
	});
});

describe("MCP listings", () => {
	it("shows how to add a remote server on the listing, and a badge on the card", async () => {
		const html = await (await app.request("/listing/citable")).text();
		expect(html).toContain(
			"claude mcp add --transport http citable https://citable.flisk.si/mcp",
		);
		expect(html).toContain("<code>check_site</code>");
		const home = await (await app.request("/?q=citable")).text();
		expect(home).toContain('<span class="mcp">MCP</span>');
	});

	it("shows a local server as a command, with its registry name", async () => {
		const html = await (await app.request("/listing/flisk")).text();
		expect(html).toContain("claude mcp add flisk -- flisk mcp");
		expect(html).toContain("io.github.flisk-sh/flisk");
		expect(mcpCommand({ id: "x" })).toBe("");
	});

	it("filters to listings with an MCP server, in the page, the API and the MCP tool", async () => {
		expect(search({ mcp: true }).items.every((e) => e.mcp)).toBe(true);
		expect(search({ mcp: true }).total).toBeGreaterThanOrEqual(5);
		const page = await (await app.request("/?mcp=1")).text();
		expect(page).toContain('<meta name="robots" content="noindex">');
		expect(page).toContain("Citable");
		expect(page).not.toContain("LangGraph");
		const api = (await (await app.request("/api/tools?mcp=1")).json()) as {
			total: number;
		};
		expect(api.total).toBe(search({ mcp: true }).total);
		const r = (await (
			await rpc(app, {
				jsonrpc: "2.0",
				id: 9,
				method: "tools/call",
				params: { name: "search_store", arguments: { mcp: true } },
			})
		).json()) as { result: { content: { text: string }[] } };
		expect(r.result.content[0].text).toContain("MCP server:");
	});

	it("labels community listings in the MCP tools and leaves official ones alone", async () => {
		type Call = {
			result: {
				content: { text: string }[];
				structuredContent: {
					reviewNotice: string | null;
					mcp: { command: string | null } | null;
				};
			};
		};
		const get = async (id: string) =>
			(await (
				await rpc(app, {
					jsonrpc: "2.0",
					id: 1,
					method: "tools/call",
					params: { name: "get_listing", arguments: { id } },
				})
			).json()) as Call;
		const community = ENTRIES.find((e) => !e.official && e.author);
		expect(community).toBeDefined();
		const c = await get(community?.id ?? "");
		expect(
			c.result.content[0].text.startsWith(
				`Listed by @${community?.author}, not reviewed by Flisk.`,
			),
		).toBe(true);
		expect(c.result.structuredContent.reviewNotice).toContain(
			"not reviewed by Flisk",
		);
		const official = await get("readme-score");
		expect(official.result.content[0].text).not.toContain("not reviewed");
		expect(official.result.structuredContent.reviewNotice).toBeNull();
		// The command of a community server is its own line and its own field, apart from the author's text.
		const pw = await get("playwright-mcp");
		expect(pw.result.content[0].text).toContain(
			"\nCommand to run, only after the user approves it: npx @playwright/mcp@latest",
		);
		expect(pw.result.content[0].text).not.toContain("run `npx");
		expect(pw.result.structuredContent.mcp?.command).toBe(
			"npx @playwright/mcp@latest",
		);
	});

	it("labels community listings in search results too", async () => {
		const r = (await (
			await rpc(app, {
				jsonrpc: "2.0",
				id: 2,
				method: "tools/call",
				params: { name: "search_store", arguments: { query: "playwright" } },
			})
		).json()) as { result: { content: { text: string }[] } };
		expect(r.result.content[0].text).toContain("not reviewed by Flisk");
	});

	it("marks both MCP tools as open world", async () => {
		const r = (await (
			await rpc(app, { jsonrpc: "2.0", id: 3, method: "tools/list" })
		).json()) as {
			result: {
				tools: {
					annotations: { openWorldHint: boolean; readOnlyHint: boolean };
				}[];
			};
		};
		expect(r.result.tools).toHaveLength(2);
		for (const t of r.result.tools) {
			expect(t.annotations.openWorldHint).toBe(true);
			expect(t.annotations.readOnlyHint).toBe(true);
		}
	});

	it("checks the MCP fields of a listing", () => {
		const ok = {
			kind: "app",
			id: "x",
			name: "X",
			tagline: "t",
			description: "d",
			group: "g",
			category: "c",
			url: "https://x.test",
		} as const;
		expect(
			problem({ ...ok, mcp: { transport: "http", url: "https://x.test/mcp" } }),
		).toBeUndefined();
		expect(
			problem({ ...ok, mcp: { transport: "http", url: "http://x.test/mcp" } }),
		).toContain("mcp.url");
		expect(
			problem({ ...ok, mcp: { transport: "stdio", command: "npx -y @x/mcp" } }),
		).toBeUndefined();
		expect(
			problem({
				...ok,
				mcp: { transport: "stdio", command: "rm -rf /; $(x)" },
			}),
		).toContain("mcp.command");
	});
});

describe("sign-in and publish scripts", () => {
	it("are served as JavaScript", async () => {
		for (const path of ["/signin.js", "/publish.js"]) {
			const res = await app.request(path);
			expect(res.headers.get("content-type")).toContain("text/javascript");
		}
	});

	it("sign in through publish.flisk.si and read only the login from a signed one-hour session", () => {
		expect(SIGNIN_JS).toContain("https://publish.flisk.si");
		expect(SIGNIN_JS).toContain("sessionStorage");
		expect(SIGNIN_JS).toContain("payload.exp > Date.now() / 1000");
		expect(SIGNIN_JS).not.toContain("localStorage.setItem(KEY");
	});

	it("both parse as JavaScript", () => {
		for (const js of [SIGNIN_JS, PUBLISH_JS])
			expect(() => new Function(js)).not.toThrow();
	});
});

describe("catalog API", () => {
	it("searches and gets listings", async () => {
		const r = (await (
			await app.request("/api/tools?q=readme&kind=app")
		).json()) as {
			total: number;
			items: { id: string }[];
		};
		expect(r.items.map((e) => e.id)).toContain("readme-score");
		const one = (await (await app.request("/api/tools/citable")).json()) as {
			name: string;
		};
		expect(one.name).toBe("Citable");
		expect((await app.request("/api/tools/nope")).status).toBe(404);
	});

	it("limits calls per client", async () => {
		const tight = createApp({ callsPerMinute: 1 });
		expect((await tight.request("/api/tools")).status).toBe(200);
		const res = await tight.request("/api/tools");
		expect(res.status).toBe(429);
		expect(res.headers.get("retry-after")).toBeTruthy();
	});

	it("gives only the unfiltered, successful catalog response a cache lifetime", async () => {
		const tight = createApp({ callsPerMinute: 2 });
		const filtered = await tight.request("/api/tools?q=readme");
		expect(filtered.status).toBe(200);
		expect(filtered.headers.get("cache-control")).toBeNull();
		const plain = await tight.request("/api/tools");
		expect(plain.status).toBe(200);
		expect(plain.headers.get("cache-control")).toBe("public, max-age=60");
		const blocked = await tight.request("/api/tools");
		expect(blocked.status).toBe(429);
		expect(blocked.headers.get("cache-control")).toBeNull();
	});
});

describe("MCP", () => {
	it("initializes, lists the tools, searches and reads a listing", async () => {
		const init = (await (
			await rpc(app, {
				jsonrpc: "2.0",
				id: 1,
				method: "initialize",
				params: { protocolVersion: "2025-03-26" },
			})
		).json()) as { result: { protocolVersion: string } };
		expect(init.result.protocolVersion).toBe("2025-03-26");
		expect(
			(await rpc(app, { jsonrpc: "2.0", method: "notifications/initialized" }))
				.status,
		).toBe(202);
		const list = (await (
			await rpc(app, { jsonrpc: "2.0", id: 2, method: "tools/list" })
		).json()) as {
			result: { tools: { name: string }[] };
		};
		expect(list.result.tools.map((t) => t.name)).toEqual([
			"search_store",
			"get_listing",
		]);
		const found = (await (
			await rpc(app, {
				jsonrpc: "2.0",
				id: 3,
				method: "tools/call",
				params: { name: "search_store", arguments: { query: "readme" } },
			})
		).json()) as { result: { content: { text: string }[]; isError: boolean } };
		expect(found.result.isError).toBe(false);
		expect(found.result.content[0].text).toContain("README Score");
		const missing = (await (
			await rpc(app, {
				jsonrpc: "2.0",
				id: 4,
				method: "tools/call",
				params: { name: "get_listing", arguments: { id: "nope" } },
			})
		).json()) as { result: { isError: boolean } };
		expect(missing.result.isError).toBe(true);
	});

	it("answers unknown methods as JSON-RPC errors", async () => {
		const bad = (await (
			await rpc(app, { jsonrpc: "2.0", id: 5, method: "nope" })
		).json()) as {
			error: { code: number };
		};
		expect(bad.error.code).toBe(-32601);
	});
});

describe("guards", () => {
	it("counts hits per window", () => {
		let t = 0;
		const limiter = new RateLimiter(2, 1000, () => t);
		expect([
			limiter.hit("a"),
			limiter.hit("a"),
			limiter.hit("a") > 0,
			limiter.hit("b"),
		]).toEqual([0, 0, true, 0]);
		t = 1000;
		expect(limiter.hit("a")).toBe(0);
	});

	it("forgets cached entries after their time and beyond the size", () => {
		let t = 0;
		const cache = new TtlCache<number>(100, 2, () => t);
		cache.set("a", 1);
		cache.set("b", 2);
		cache.set("c", 3);
		expect(cache.get("a")).toBeUndefined();
		t = 100;
		expect(cache.get("c")).toBeUndefined();
	});
});

describe("security headers", () => {
	it("sends strict-transport-security on the home page", async () => {
		const res = await app.request("/");
		expect(res.status).toBe(200);
		expect(res.headers.get("strict-transport-security")).toBe(
			"max-age=31536000; includeSubDomains",
		);
	});

	it("sends strict-transport-security on the crawler redirect too", async () => {
		const res = await app.request("/?q=docker", {
			headers: { "user-agent": "Mozilla/5.0 (compatible; Amazonbot/0.1)" },
		});
		expect(res.status).toBe(301);
		expect(res.headers.get("strict-transport-security")).toBe(
			"max-age=31536000; includeSubDomains",
		);
	});
});

describe("skills page search", () => {
	it("filters skills by the typed words and keeps them in the links", async () => {
		const html = await (
			await app.request("/skills?q=review&sort=stars")
		).text();
		expect(html).toContain('name="q" value="review"');
		expect(html).toContain("Find skill");
		expect(html).toContain("q=review");
	});
	it("says so, and offers the store search, when nothing matches", async () => {
		const html = await (await app.request("/skills?q=zzzqqqxxx")).text();
		expect(html).toContain("No skills match");
		expect(html).toContain("search the whole store");
	});
});

describe("untrusted request input", () => {
	const open = createApp({});
	it("ignores a forwarded host or protocol that is not a plain host or http(s)", async () => {
		const res = await open.request("/about/", {
			headers: {
				"x-forwarded-host": "evil.example/@x",
				"x-forwarded-proto": "javascript",
			},
		});
		expect(res.status).toBe(301);
		const location = res.headers.get("location") ?? "";
		expect(location).not.toContain("evil.example");
		expect(location).not.toContain("javascript");
		expect(location.endsWith("/about")).toBe(true);
	});
	it("keeps a well-formed forwarded host on the redirect", async () => {
		const res = await open.request("/about/", {
			headers: {
				"x-forwarded-host": "tools.example:8443",
				"x-forwarded-proto": "https",
			},
		});
		expect(res.headers.get("location")).toBe(
			"https://tools.example:8443/about",
		);
	});
	it("drops markup characters from the search text", async () => {
		const res = await open.request("/?q=%3Cscript%3E%22x%22");
		const html = await res.text();
		expect(html).not.toContain("<script>x");
		expect(html).toContain('value="scriptx"');
	});
});
