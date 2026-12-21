// Cloudflare Worker entry: the same Hono app as index.ts, served from the edge instead of a Render container.
// Settings come from [vars] in wrangler.toml (PUBLIC_URL, TRUST_PROXY, CALLS_PER_MINUTE).
import { createApp } from "./app";
import { addCall, CallCounter, totalCalls } from "./counter.js";
import { withEdgeCache } from "./edge-cache";
import { parseProxyMode } from "./guard";
import { withSecurityHeaders } from "./security-headers";

export { CallCounter };

/** The part of a Durable Object namespace that src/counter.js uses. */
interface CounterNamespace {
	idFromName(name: string): unknown;
	// biome-ignore lint/suspicious/noExplicitAny: the id type is the runtime's
	get(id: any): { fetch(url: string, init?: RequestInit): Promise<Response> };
}

interface Env {
	/** The Durable Object that counts MCP tool calls (src/counter.js): a tool name and a number. */
	COUNTER?: CounterNamespace;
	PUBLIC_URL?: string;
	TRUST_PROXY?: string;
	CALLS_PER_MINUTE?: string;
}

let app: ReturnType<typeof createApp> | undefined;
/** The count's Durable Object, taken from the newest request: the app is built once and outlives its first request. */
let counter: CounterNamespace | undefined;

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
		counter = env.COUNTER;
		app ??= createApp({
			publicUrl: env.PUBLIC_URL || undefined,
			proxy: parseProxyMode(env.TRUST_PROXY),
			callsPerMinute: Number(env.CALLS_PER_MINUTE) || undefined,
			onCall: (tool, run) => {
				if (counter) run.waitUntil(addCall(counter, tool));
			},
			totalCalls: async () => (counter ? totalCalls(counter) : undefined),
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
