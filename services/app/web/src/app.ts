// Routes. The store is the home page (search and filters in the address) and /listing/<id>; /publish is the form that
// opens a pull request. Everything else is the site around it: SEO files, icons, the catalog API and MCP.
import { Hono } from "hono";
import { ASSETS } from "./assets.generated";
import { ENTRIES, findEntry, KINDS, search } from "./catalog";
import { PORTFOLIO_JS, PUBLISH_JS, SIGNIN_JS } from "./client";
import { hasAppCookie, SEO_CACHE_CONTROL } from "./edge-cache";
import {
	clientIp,
	isCrawler,
	type ProxyMode,
	RateLimiter,
	securityHeaders,
} from "./guard";
import { LANGS, langOfPath } from "./i18n";
import { handleMcp } from "./mcp";
import {
	aboutPage,
	homePage,
	labPage,
	listingPage,
	notFoundPage,
	publishPage,
	ratePage,
} from "./pages";
import { cleanName, meString, parseMe, portfolioMarkdown } from "./portfolio";
import { HOST_CHARS, only, URL_CHARS } from "./safe-text";
import {
	esc,
	ICONS,
	llmsTxt,
	mcpServerCard,
	robotsTxt,
	securityTxt,
	sitemapXml,
	webManifest,
} from "./seo";
import { SITE } from "./site";
import { issueUrl, readAnswer } from "./umux";
import {
	askPage,
	compassPage,
	journeysPage,
	portfolioPage,
	radarPage,
	rolesPage,
	skillsPage,
} from "./viewpages";

export interface AppOptions {
	/** Told the name of each known tool that is called (the Worker counts them). It must not throw or be waited for. */
	onCall?: (
		tool: string,
		run: { waitUntil(p: Promise<unknown>): void },
	) => void;
	/** The number of MCP tool calls so far; undefined when it cannot be read. */
	totalCalls?: () => Promise<number | undefined>;
	/** The address people use, ending in a slash. Without it, each request's own address (see baseOf). */
	publicUrl?: string;
	proxy?: ProxyMode;
	/** API and MCP calls per client per minute. */
	callsPerMinute?: number;
	/** The date sitemap.xml gives as lastmod: when this build started. */
	builtAt?: Date;
}

/** The icons and the social card from assets.generated.ts, decoded once. tests/seo.test.ts fails on a missing one. */
function loadAssets(): Map<string, { body: Uint8Array; type: string }> {
	const files = new Map<string, { body: Uint8Array; type: string }>();
	for (const name of Object.values(ICONS)) {
		const asset = ASSETS[name];
		if (asset)
			files.set(name, {
				body: Buffer.from(asset.base64, "base64"),
				type: asset.type,
			});
	}
	return files;
}

export function createApp(options: AppOptions = {}) {
	const proxy = options.proxy ?? "none";
	const limit = new RateLimiter(options.callsPerMinute ?? 120, 60 * 1000);
	const lastmod = (options.builtAt ?? new Date()).toISOString().slice(0, 10);
	const files = loadAssets();
	const app = new Hono();
	// With no fixed public URL, the crawler files may contain proxy-supplied addresses.
	const seoHeaders = options.publicUrl
		? { "cache-control": SEO_CACHE_CONTROL }
		: undefined;

	/**
	 * The site address without the trailing slash: publicUrl when set (online), else this request's own origin and the
	 * prefix a proxy stripped (X-Forwarded-Prefix, /api/web behind Flisk's local proxy).
	 */
	const baseOf = (c: {
		req: { url: string; header: (name: string) => string | undefined };
	}) => {
		if (options.publicUrl) return options.publicUrl.replace(/\/$/, "");
		const prefix = c.req.header("x-forwarded-prefix") ?? "";
		const url = new URL(c.req.url);
		const fwdProto = c.req.header("x-forwarded-proto");
		// Always one of two literals, never text from the request.
		const proto =
			fwdProto === "http" || (fwdProto !== "https" && url.protocol === "http:")
				? "http"
				: "https";
		const fwdHost = c.req.header("x-forwarded-host");
		const host =
			fwdHost && /^[A-Za-z0-9.-]+(:\d{1,5})?$/.test(fwdHost)
				? only(fwdHost, HOST_CHARS)
				: /^[A-Za-z0-9.-]+(:\d{1,5})?$|^\[[0-9a-f:.]+\](:\d{1,5})?$/i.test(
							url.host,
						)
					? only(url.host, HOST_CHARS)
					: "localhost";
		return esc(
			`${proto}://${host}${/^(\/[\w.-]+)+$/.test(prefix) ? only(prefix, `${HOST_CHARS}/_`) : ""}`,
		);
	};

	const limited = (c: { req: { raw: Request }; env: unknown }) => {
		const env = c.env as
			| { requestIP?: (r: Request) => { address: string } | null }
			| undefined;
		return limit.hit(
			clientIp(c.req.raw.headers, env?.requestIP?.(c.req.raw)?.address, proxy),
		);
	};

	/**
	 * A crawler on a filter URL (any query string) goes back to the plain page in one cheap 301. robots.txt asks them to stay
	 * off, but not every crawler reads `/*?` (Amazonbot and MJ12bot kept walking the filter links after GPTBot stopped, about
	 * 4,000 Worker requests a day on the account's free 100,000). A fetch a person asked for (ChatGPT-User, Claude-User) is
	 * not a crawl and keeps its query.
	 */
	app.use("*", async (c, next) => {
		const url = new URL(c.req.url);
		const ua = c.req.header("user-agent") ?? "";
		if (
			url.search &&
			(c.req.method === "GET" || c.req.method === "HEAD") &&
			isCrawler(ua)
		)
			return c.body(null, 301, {
				location: `${baseOf(c)}${url.pathname}`,
				"cache-control": "public, max-age=86400",
				"x-robots-tag": "noindex, nofollow",
				...securityHeaders(),
			});
		await next();
	});

	/**
	 * A page path with a trailing slash (/about/) is the same page as its no-slash form (/about): redirect (301) to the
	 * canonical address so copied links, crawlers and search results all agree on one URL. The root "/" is left alone, and
	 * the query string is kept on the redirect. Only GET and HEAD are redirected; other methods fall through unchanged.
	 */
	app.use("*", async (c, next) => {
		if (c.req.method !== "GET" && c.req.method !== "HEAD") return next();
		const url = new URL(c.req.url);
		const path = url.pathname;
		if (path.length > 1 && path.endsWith("/")) {
			// Each segment is decoded and encoded again, so the redirect names a path on this site and nothing else.
			let canonical: string;
			try {
				canonical = path
					.replace(/\/$/, "")
					.split("/")
					.map((segment) => encodeURIComponent(decodeURIComponent(segment)))
					.join("/");
				canonical = only(canonical, URL_CHARS);
			} catch {
				return next();
			}
			// The query is parsed and written again, so it carries pairs and nothing else.
			const query = only(new URLSearchParams(url.search).toString(), URL_CHARS);
			const base = baseOf(c);
			const target = `${base}${canonical}${query ? `?${query}` : ""}`;
			// Only an address under this site is ever sent as the Location.
			if (!target.startsWith(`${base}/`) || target.startsWith(`${base}//`))
				return next();
			const to = new URL(target);
			if (to.origin !== new URL(base).origin) return next();
			return c.redirect(to.href, 301);
		}
		return next();
	});

	app.use("*", async (c, next) => {
		await next();
		for (const [k, v] of Object.entries(securityHeaders()))
			if (!c.res.headers.has(k)) c.res.headers.set(k, v);
		const url = new URL(c.req.url);
		// A filtered view (any query string) is not a page to index or to follow links from: see robotsTxt().
		if (
			c.req.method === "GET" &&
			url.search &&
			!c.res.headers.has("x-robots-tag")
		)
			c.res.headers.set("x-robots-tag", "noindex, nofollow");
		// Anonymous search/filter responses are cacheable; cookie-bearing requests stay private.
		if (
			c.req.method === "GET" &&
			url.pathname === "/" &&
			url.search &&
			c.res.status === 200 &&
			!c.res.headers.has("cache-control")
		)
			c.res.headers.set(
				"cache-control",
				hasAppCookie(c.req.header("cookie"))
					? "private, max-age=0, no-store"
					: "public, max-age=300, s-maxage=600",
			);
	});

	app.get("/health", (c) =>
		c.json({ status: "ok", service: SITE.name.toLowerCase() }),
	);
	app.get("/ready", (c) => c.json({ ready: true }));

	// Pages
	const knownGroup = (group: string | undefined) =>
		ENTRIES.some((e) => e.group === group) ? group : undefined;
	const idChars = (v: string | undefined) =>
		v === undefined ? undefined : v.replace(/[^\w,-]/g, "").slice(0, 200);
	const sortOf = (v: string | undefined) =>
		v === "stars" ? "stars" : v === "easy" ? "easy" : undefined;
	const homeQuery = (c: {
		req: { query: (name: string) => string | undefined };
	}) => ({
		q: (c.req.query("q") ?? "").replace(/[<>"'`]/g, "").slice(0, 100),
		// Each filter is rebuilt from the catalog's own values (or reduced to id characters), never the query's text.
		kind: KINDS.find((k) => k.id === c.req.query("kind"))?.id,
		group: knownGroup(c.req.query("group")),
		mcp: c.req.query("mcp") === "1",
		ring: idChars(c.req.query("ring")),
		check: idChars(c.req.query("check")),
		category: ENTRIES.find((e) => e.category === c.req.query("category"))
			?.category,
		sort: sortOf(c.req.query("sort")),
		page: Number(c.req.query("page")) || 1,
	});
	app.get("/", (c) => c.html(homePage(baseOf(c), homeQuery(c))));
	// The zone rewrites a plain "/" to this path, where a file answers it (static-pages.ts). This is the fallback.
	app.get("/home", (c) => c.html(homePage(baseOf(c), homeQuery(c))));
	app.get("/about", (c) => c.html(aboutPage(baseOf(c))));

	// Translations: the same four pages (and a 404) under /pt-br/, /es-ar/ and /zh/. See i18n.ts.
	for (const l of LANGS) {
		if (!l.prefix) continue;
		app.get(`/${l.prefix}`, (c) =>
			c.html(homePage(baseOf(c), homeQuery(c), l.code)),
		);
		app.get(`/${l.prefix}/about`, (c) => c.html(aboutPage(baseOf(c), l.code)));
		app.get(`/${l.prefix}/publish`, (c) =>
			c.html(publishPage(baseOf(c), l.code)),
		);
		app.get(`/${l.prefix}/listing/:id`, (c) => {
			const entry = findEntry(c.req.param("id"));
			if (!entry) return c.html(notFoundPage(baseOf(c), l.code), 404);
			return c.html(listingPage(baseOf(c), entry, l.code));
		});
	}
	app.get("/lab", (c) => c.html(labPage(baseOf(c), c.req.query("kind"))));
	app.get("/compass", (c) =>
		c.html(compassPage(baseOf(c), c.req.query("family"))),
	);
	app.get("/radar", (c) => c.html(radarPage(baseOf(c), c.req.query("family"))));
	app.get("/journeys", (c) =>
		c.html(journeysPage(baseOf(c), c.req.query("track"), c.req.query("know"))),
	);
	app.get("/roles", (c) =>
		c.html(
			rolesPage(
				baseOf(c),
				c.req.query("group"),
				c.req.query("know") ?? c.req.query("q"),
			),
		),
	);
	app.get("/skills", (c) =>
		c.html(
			skillsPage(
				baseOf(c),
				c.req.query("cat"),
				Number(c.req.query("page")) || 1,
				c.req.query("q"),
				c.req.query("sort"),
			),
		),
	);
	app.get("/rate", (c) => c.html(ratePage(baseOf(c))));
	app.get("/umux", (c) => {
		const answer = readAnswer(c.req.query("c"), c.req.query("e"));
		if (!answer) return c.html(ratePage(baseOf(c)), 400);
		return c.redirect(
			issueUrl(SITE.repo, answer, c.req.query("note") ?? "", baseOf(c)),
			303,
		);
	});
	app.get("/portfolio", (c) =>
		c.html(
			portfolioPage(baseOf(c), {
				me: c.req.query("me"),
				name: c.req.query("name"),
				family: c.req.query("family"),
			}),
		),
	);
	app.get("/portfolio.md", (c) => {
		const me = parseMe(c.req.query("me"));
		const name = cleanName(c.req.query("name"));
		const link = `${baseOf(c)}/portfolio?me=${encodeURIComponent(meString(me))}`;
		return c.body(portfolioMarkdown(me, name, link), 200, {
			"content-type": "text/markdown; charset=utf-8",
			"content-disposition": 'attachment; filename="portfolio.md"',
		});
	});
	app.get("/ask", (c) =>
		c.html(askPage(baseOf(c), (c.req.query("q") ?? "").slice(0, 200))),
	);
	app.get("/publish", (c) => c.html(publishPage(baseOf(c))));
	app.get("/listing/:id", (c) => {
		const entry = findEntry(c.req.param("id"));
		if (!entry) return c.html(notFoundPage(baseOf(c)), 404);
		return c.html(listingPage(baseOf(c), entry));
	});
	for (const [path, body] of [
		["/signin.js", SIGNIN_JS],
		["/publish.js", PUBLISH_JS],
		["/portfolio.js", PORTFOLIO_JS],
	] as const)
		app.get(path, (c) =>
			c.body(body, 200, {
				"content-type": "text/javascript; charset=utf-8",
				"cache-control": "public, max-age=300",
			}),
		);

	// For search engines and AI assistants
	app.get("/robots.txt", (c) => c.text(robotsTxt(baseOf(c)), 200, seoHeaders));
	app.get("/sitemap.xml", (c) => {
		const paths = [
			"lab",
			"compass",
			"radar",
			"journeys",
			"roles",
			"skills",
			"ask",
			"portfolio",
		];
		// These exist in every language, so each is listed once per language with its alternates.
		const translated = [
			"",
			"about",
			"publish",
			...ENTRIES.map((e) => `listing/${e.id}`),
		];
		return c.body(sitemapXml(baseOf(c), paths, lastmod, translated), 200, {
			"content-type": "application/xml; charset=utf-8",
			...seoHeaders,
		});
	});
	app.get("/llms.txt", (c) =>
		c.text(
			llmsTxt(baseOf(c), [
				{
					name: "The store",
					path: "",
					note: `${ENTRIES.length} dev tools, agent skills and apps; search with ?q=`,
				},
				{
					name: "Catalog API",
					path: "api/tools",
					note: "search the catalog as JSON: ?q=, kind=, group=, mcp=1, page=",
				},
				{
					name: "MCP server",
					path: "mcp",
					note: "Streamable HTTP, tools search_store and get_listing",
				},
				{
					name: "About and FAQ",
					path: "about",
					note: "what it does and stores",
				},
			]),
			200,
			seoHeaders,
		),
	);
	app.get("/site.webmanifest", (c) =>
		c.body(webManifest(baseOf(c)), 200, {
			"content-type": "application/manifest+json",
		}),
	);
	app.get("/.well-known/security.txt", (c) => c.text(securityTxt(baseOf(c))));
	// The MCP Server Card: one body at both well-known paths. GET and HEAD, readable from any origin.
	for (const path of [
		"/.well-known/mcp-server-card.json",
		"/.well-known/mcp/server-card.json",
	])
		app.on(["GET", "HEAD"], path, (c) =>
			c.body(mcpServerCard(baseOf(c)), 200, {
				"content-type": "application/json; charset=utf-8",
				"access-control-allow-origin": "*",
				"cache-control": "public, max-age=3600",
			}),
		);
	for (const [name, file] of files)
		app.get(`/${name}`, (c) =>
			c.body(file.body as Uint8Array<ArrayBuffer>, 200, {
				"content-type": file.type,
				"cache-control": "public, max-age=604800",
			}),
		);

	// For code
	const tooMany = (c: Parameters<typeof limited>[0]) => {
		const wait = limited(c);
		return wait > 0
			? new Response(JSON.stringify({ error: "Too many requests." }), {
					status: 429,
					headers: {
						"content-type": "application/json",
						"retry-after": String(wait),
					},
				})
			: undefined;
	};
	app.get("/api/tools", (c) => {
		const blocked = tooMany(c);
		if (blocked) return blocked;
		const r = search({
			q: c.req.query("q"),
			kind: c.req.query("kind"),
			group: c.req.query("group"),
			mcp: c.req.query("mcp") === "1",
			ring: c.req.query("ring"),
			check: c.req.query("check"),
			category: c.req.query("category"),
			sort: ["stars", "easy"].includes(c.req.query("sort") ?? "")
				? (c.req.query("sort") as "stars" | "easy")
				: undefined,
			page: Number(c.req.query("page")) || 1,
		});
		if (!new URL(c.req.url).search)
			c.header("cache-control", "public, max-age=60");
		return c.json(r);
	});
	app.get("/api/tools/:id", (c) => {
		const blocked = tooMany(c);
		if (blocked) return blocked;
		const entry = findEntry(c.req.param("id"));
		return entry ? c.json(entry) : c.json({ error: "No such listing." }, 404);
	});

	app.get("/mcp", (c) =>
		c.text("Send MCP requests with POST.", 405, { allow: "POST" }),
	);
	// What GEL's endowment check reads: the number of MCP tool calls so far.
	app.get("/api/count", async (c) => {
		const made = await options.totalCalls?.();
		return made === undefined
			? c.json({ error: "Count unavailable" }, 503)
			: c.json({ made });
	});

	app.post("/mcp", async (c) => {
		const wait = limited(c);
		if (wait > 0)
			return c.json(
				{
					jsonrpc: "2.0",
					id: null,
					error: { code: -32000, message: "Too many requests." },
				},
				429,
			);
		let body: unknown;
		try {
			body = await c.req.json();
		} catch {
			return c.json(
				{
					jsonrpc: "2.0",
					id: null,
					error: { code: -32700, message: "Parse error" },
				},
				400,
			);
		}
		// GEL's own checks (user agent "gel-...") are not someone using a tool.
		let run: { waitUntil(p: Promise<unknown>): void } | undefined;
		try {
			run = c.executionCtx; // throws where there is none (the Bun server)
		} catch {}
		const ours = c.req.header("user-agent")?.startsWith("gel-");
		const answer = await handleMcp(
			body,
			run && !ours && options.onCall
				? (tool) => options.onCall?.(tool, run)
				: undefined,
		);
		return answer === undefined ? c.body(null, 202) : c.json(answer);
	});

	app.notFound((c) =>
		c.html(
			notFoundPage(baseOf(c), langOfPath(new URL(c.req.url).pathname.slice(1))),
			404,
		),
	);
	return app;
}
