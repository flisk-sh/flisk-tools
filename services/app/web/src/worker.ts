// Cloudflare Worker entry: the same Hono app as index.ts, served from the edge instead of a Render container.
// Settings come from [vars] in wrangler.toml (PUBLIC_URL, TRUST_PROXY, CALLS_PER_MINUTE).
import { createApp } from "./app";
import { withEdgeCache } from "./edge-cache";
import { parseProxyMode } from "./guard";
import { withSecurityHeaders } from "./security-headers";

interface Env {
	PUBLIC_URL?: string;
	TRUST_PROXY?: string;
	CALLS_PER_MINUTE?: string;
}

let app: ReturnType<typeof createApp> | undefined;

/**
 * Checks if the request is plain HTTP and returns a 301 redirect to HTTPS.
 * Preserves the full path and query string.
 */
function requireHTTPS(request: Request): Response | null {
	const url = new URL(request.url);
	if (url.protocol === "http:") {
		url.protocol = "https:";
		return Response.redirect(url.href, 301);
	}
	return null;
}

export default {
	fetch(
		request: Request,
		env: Env,
		ctx: { waitUntil(p: Promise<unknown>): void },
	): Promise<Response> {
		// 1. Intercept HTTP requests immediately
		const redirect = requireHTTPS(request);
		if (redirect) {
			// Return the 301 redirect, sharing the HSTS/security headers work
			return Promise.resolve(redirect).then(withSecurityHeaders);
		}

		// 2. Normal HTTPS request processing
		app ??= createApp({
			publicUrl: env.PUBLIC_URL || undefined,
			proxy: parseProxyMode(env.TRUST_PROXY),
			callsPerMinute: Number(env.CALLS_PER_MINUTE) || undefined,
		});
		const a = app;
		const cache = (
			globalThis as { caches?: { default?: import("./edge-cache").EdgeCache } }
		).caches?.default;
		return withEdgeCache(
			request,
			(r) => a.fetch(r, env, ctx as never),
			cache,
			(p) => ctx.waitUntil(p),
		).then(withSecurityHeaders);
	},
};
