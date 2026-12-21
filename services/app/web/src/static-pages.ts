// The pages and files that never depend on the query string, written out at build time (scripts/static-pages.ts).
// Cloudflare serves a file without running the Worker, so it does not count against the 100,000 free requests a day the
// account's Workers share; the edge cache (edge-cache.ts) saves CPU time but every hit still counts as a request.
//
// A path without a file falls through to the Worker, which answers it the same way. Pages that read the query (search and
// filters on the home page, /lab, /skills and so on) must stay out of this list: a file ignores the query.
import { createApp } from "./app";
import { ENTRIES } from "./catalog";
import { securityHeaders } from "./guard";
import { LANGS, pagePath } from "./i18n";
import { ICONS } from "./seo";

/**
 * The plain home page. `/` itself cannot be a file, because `/?q=docker` is the search. A rewrite rule on the zone sends
 * `/` with an empty query here (DEPLOY.md); the Worker answers this path too, so the rule never leads to a 404.
 */
export const HOME_PATH = "/home";

const SCRIPTS = ["/signin.js", "/publish.js", "/portfolio.js"];
const CRAWLER_FILES = ["/robots.txt", "/sitemap.xml", "/llms.txt"];
const ICON_FILES = Object.values(ICONS).map((name) => `/${name}`);

export function staticPaths(): string[] {
	const pages = LANGS.flatMap((l) =>
		["about", "publish", ...ENTRIES.map((e) => `listing/${e.id}`)].map(
			(path) => `/${pagePath(l.code, path)}`,
		),
	);
	return [
		HOME_PATH,
		"/rate",
		...pages,
		...SCRIPTS,
		...CRAWLER_FILES,
		...ICON_FILES,
	];
}

/** File name (no leading slash) to body, answered by the same app the Worker runs, so a file cannot drift from it. */
export async function* staticFiles(
	publicUrl: string,
): AsyncGenerator<[string, Uint8Array]> {
	const app = createApp({ publicUrl });
	for (const path of staticPaths()) {
		const res = await app.request(new URL(path, publicUrl).href);
		if (res.status !== 200) throw new Error(`${path} answered ${res.status}`);
		const html = res.headers.get("content-type")?.startsWith("text/html");
		yield [
			`${path.slice(1)}${html ? ".html" : ""}`,
			new Uint8Array(await res.arrayBuffer()),
		];
	}
}

/** Cloudflare's `_headers` file: the Worker's security headers and browser cache times, for the files. */
export function headersFile(): string {
	const rule = (path: string, headers: Record<string, string>) =>
		[path, ...Object.entries(headers).map(([k, v]) => `  ${k}: ${v}`)].join(
			"\n",
		);
	const cache = (paths: string[], seconds: number) =>
		paths.map((path) =>
			rule(path, { "cache-control": `public, max-age=${seconds}` }),
		);
	const pages = LANGS.flatMap((l) =>
		["about", "publish", "listing/*"].map((p) => `/${pagePath(l.code, p)}`),
	);
	return `${[
		rule("/*", securityHeaders()),
		...cache([HOME_PATH, "/rate", ...pages, ...SCRIPTS], 300),
		...cache(CRAWLER_FILES, 3600),
		...cache(ICON_FILES, 604800),
	].join("\n\n")}\n`;
}
