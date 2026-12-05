// Every HTML page here is a pure function of its URL (the catalog is built in), so an anonymous non-crawler GET
// page (including search and filter views) is kept in the data center's Cache API for 10 minutes. The three public
// crawler files can opt in to their own cache lifetime. Rendering the home page with ~800 listings or a long search
// query takes over the Workers Free limit of 10 ms a request; a cache hit takes well under 1 ms. Cache API reads and
// writes are free and do not count as Worker requests.
// Requests with an app Cookie header bypass the cache; Cloudflare's own cookies (cf_clearance and friends) do not.
// Crawlers on query-string URLs bypass the cache so they still reach the app's 301 redirect (app.ts).
import { isCrawler } from "./guard";

const TTL_SECONDS = 600;
// Browsers keep a page 5 minutes (a reload within that costs no Worker request); this cache keeps it 10.
const CACHE_CONTROL = `public, max-age=300, s-maxage=${TTL_SECONDS}`;
// A 404 for a guessed listing id is cheap and stable; one minute stops crawler fan-out.
const NOT_FOUND_CACHE_CONTROL = "public, max-age=60, s-maxage=60";
const SKIP = /^\/(api\/|mcp|health|ready|umux)/;

// A content hash lets a repeat visit get a 304 instead of the whole page. It
// changes on a deploy because the rendered HTML does, without a version file.
function etagOf(body: string): string {
	let h = 0x811c9dc5;
	for (let i = 0; i < body.length; i++) {
		h ^= body.charCodeAt(i);
		h = Math.imul(h, 0x01000193);
	}
	return `"${(h >>> 0).toString(16)}-${body.length.toString(16)}"`;
}

export interface EdgeCache {
	match(request: Request): Promise<Response | undefined>;
	put(request: Request, response: Response): Promise<void>;
}

export const SEO_CACHE_CONTROL = "public, max-age=3600, s-maxage=3600";

const SEO_TYPES = new Map([
	["/sitemap.xml", "application/xml"],
	["/robots.txt", "text/plain"],
	["/llms.txt", "text/plain"],
]);

async function withEtag(request: Request, res: Response): Promise<Response> {
	if (
		res.status !== 200 ||
		!(res.headers.get("content-type") ?? "").includes("text/html") ||
		res.headers.has("set-cookie")
	)
		return res;
	const etag = etagOf(await res.clone().text());
	if (request.headers.get("if-none-match") === etag) {
		return new Response(null, {
			status: 304,
			headers: { "cache-control": CACHE_CONTROL, etag },
		});
	}
	const out = new Response(res.body, res);
	out.headers.set("etag", etag);
	return out;
}

// Cloudflare's own cookies (cf_clearance from the bot challenge, __cf_bm, _cfuvid)
// say nothing about who the visitor is, so they must not defeat the cache: a crawler
// that passes the challenge carries cf_clearance on every request.
export function hasAppCookie(header: string | null | undefined): boolean {
	if (!header) return false;
	for (const part of header.split(";")) {
		const name = part.split("=")[0]?.trim();
		if (name && !/^_?c?f_|^__cf/i.test(name)) return true;
	}
	return false;
}

export async function withEdgeCache(
	request: Request,
	render: (request: Request) => Response | Promise<Response>,
	cache: EdgeCache | undefined,
	waitUntil: (p: Promise<unknown>) => void,
): Promise<Response> {
	const url = new URL(request.url);
	const hasCookie = hasAppCookie(request.headers.get("cookie"));
	const crawlerQuery =
		Boolean(url.search) && isCrawler(request.headers.get("user-agent") ?? "");
	if (
		!cache ||
		request.method !== "GET" ||
		hasCookie ||
		crawlerQuery ||
		SKIP.test(url.pathname)
	)
		return render(request);
	const key = new Request(url.toString(), { method: "GET" });
	const seoType = SEO_TYPES.get(url.pathname);
	const hit = await cache.match(key).catch(() => undefined);
	// A hit comes back with the zone's browser-cache TTL (4 hours) in place of ours; reset it so a deploy shows within minutes.
	if (hit) {
		const fresh = new Response(hit.body, hit);
		fresh.headers.set(
			"cache-control",
			seoType
				? SEO_CACHE_CONTROL
				: hit.status === 404
					? NOT_FOUND_CACHE_CONTROL
					: CACHE_CONTROL,
		);
		return withEtag(request, fresh);
	}
	const res = await render(request);
	// Cache the "no such listing" page briefly: bots probe /listing/<guess> by the
	// thousand, and an uncached 404 invokes this Worker on every guess.
	if (res.status === 404 && !res.headers.has("set-cookie")) {
		const missType = res.headers.get("content-type")?.split(";")[0]?.trim();
		if (missType !== "text/html") return res;
		const stored = new Response(res.body, res);
		stored.headers.set("cache-control", NOT_FOUND_CACHE_CONTROL);
		waitUntil(cache.put(key, stored.clone()).catch(() => {}));
		return stored;
	}
	if (res.status !== 200 || res.headers.has("set-cookie")) return res;
	const type = res.headers.get("content-type")?.split(";")[0]?.trim();
	if (seoType) {
		if (
			type === seoType &&
			res.headers.get("cache-control") === SEO_CACHE_CONTROL
		)
			waitUntil(cache.put(key, res.clone()).catch(() => {}));
		return res;
	}
	const cacheControl = res.headers.get("cache-control") ?? "";
	if (type !== "text/html" || /\b(private|no-store)\b/i.test(cacheControl))
		return res;
	const stored = new Response(res.body, res);
	// s-maxage is for this cache only; browsers keep revalidating as before (max-age=0).
	stored.headers.set(
		"cache-control",
		`public, max-age=0, s-maxage=${TTL_SECONDS}`,
	);
	waitUntil(cache.put(key, stored.clone()).catch(() => {}));
	return withEtag(request, stored);
}
