// Search, link previews and AI answers: the <head> of every page, JSON-LD, robots.txt, sitemap.xml, llms.txt,
// site.webmanifest and security.txt. All of it comes from SITE (site.ts) and the address the site is served at.
import escapeHtml from "escape-html";
import { dict, LANGS, type Lang, langInfo, pagePath } from "./i18n";
import { SITE } from "./site";

/** Escapes text for HTML content and quoted attributes. A library, so SonarCloud knows it for a sanitizer. */
export const esc = (s: string) => escapeHtml(s);

/** The files the head and the manifest link to, from icons.generated.ts (delivered by flisk-sh/flisk-emoji). */
export const ICONS = {
	ico: "favicon.ico",
	svg: "icon.svg",
	apple: "apple-touch-icon.png",
	png192: "icon-192.png",
	png512: "icon-512.png",
	maskable: "icon-maskable-512.png",
	og: "og.png",
} as const;

export interface PageMeta {
	/** The page's path under the site, without the leading slash: "" for home, "about", "1d1c1a/fbfaf7". */
	path: string;
	/** Under 60 characters. The site name is added after it, except on the home page. */
	title: string;
	/** 140 to 160 characters. */
	description: string;
	noindex?: boolean;
	/** Extra JSON-LD nodes for this page, added to the site's own graph. */
	jsonLd?: object[];
	/** Breadcrumbs after Home, for BreadcrumbList JSON-LD. */
	crumbs?: { name: string; path: string }[];
	/** The language the page is written in. English when left out. */
	lang?: Lang;
	/** The same page in each language that has it, as paths (see translationsOf). It adds hreflang links. */
	translations?: Partial<Record<Lang, string>>;
}

/** `base` is the site address without the trailing slash: https://example.com, or …/api/web behind Flisk's proxy. */
export function head(base: string, page: PageMeta): string {
	const lang = page.lang ?? "en";
	const t = dict(lang);
	const url = `${base}/${page.path}`;
	const title =
		page.path === pagePath(lang, "")
			? page.title
			: `${page.title} · ${SITE.name}`;
	const alternates = Object.entries(page.translations ?? {}).flatMap(
		([code, path]) => {
			const info = LANGS.find((l) => l.code === code);
			return info && path !== undefined
				? [
						`<link rel="alternate" hreflang="${info.html}" href="${esc(`${base}/${path}`)}">`,
					]
				: [];
		},
	);
	const english = page.translations?.en;
	const root = new URL(`${base}/`).pathname.replace(/\/$/, "");
	const tags = [
		'<meta charset="utf-8">',
		'<meta name="viewport" content="width=device-width,initial-scale=1">',
		`<title>${esc(title)}</title>`,
		`<meta name="description" content="${esc(page.description)}">`,
		`<link rel="canonical" href="${esc(url)}">`,
		...alternates,
		english !== undefined
			? `<link rel="alternate" hreflang="x-default" href="${esc(`${base}/${english}`)}">`
			: "",
		page.noindex
			? '<meta name="robots" content="noindex">'
			: '<meta name="robots" content="index,follow,max-image-preview:large">',
		`<meta name="theme-color" content="${SITE.themeColor.light}" media="(prefers-color-scheme: light)">`,
		`<meta name="theme-color" content="${SITE.themeColor.dark}" media="(prefers-color-scheme: dark)">`,
		'<meta name="color-scheme" content="light dark">',
		`<link rel="icon" href="${root}/${ICONS.ico}" sizes="32x32">`,
		`<link rel="icon" href="${root}/${ICONS.svg}" type="image/svg+xml">`,
		`<link rel="apple-touch-icon" href="${root}/${ICONS.apple}">`,
		`<link rel="manifest" href="${root}/site.webmanifest">`,
		`<link rel="alternate" type="text/plain" href="${root}/llms.txt" title="llms.txt">`,
		`<meta property="og:type" content="website">`,
		`<meta property="og:site_name" content="${esc(SITE.name)}">`,
		`<meta property="og:locale" content="${langInfo(lang).og}">`,
		`<meta property="og:url" content="${esc(url)}">`,
		`<meta property="og:title" content="${esc(title)}">`,
		`<meta property="og:description" content="${esc(page.description)}">`,
		`<meta property="og:image" content="${esc(`${base}/${ICONS.og}`)}">`,
		'<meta property="og:image:width" content="1200">',
		'<meta property="og:image:height" content="630">',
		`<meta property="og:image:alt" content="${esc(`${SITE.name}: ${t.tagline}`)}">`,
		'<meta name="twitter:card" content="summary_large_image">',
		SITE.twitter ? `<meta name="twitter:site" content="${SITE.twitter}">` : "",
		`<script type="application/ld+json">${jsonLd(base, page)}</script>`,
	];
	return tags.filter(Boolean).join("\n");
}

/** One schema.org @graph: the WebSite, who makes it, the app itself, and the page's own nodes. */
export function jsonLd(base: string, page: PageMeta): string {
	const home = `${base}/`;
	const lang = page.lang ?? "en";
	const t = dict(lang);
	const graph: object[] = [
		{
			"@type": "WebSite",
			"@id": `${home}#website`,
			url: home,
			name: SITE.name,
			description: t.description,
			inLanguage: langInfo(lang).html,
			publisher: { "@id": `${home}#publisher` },
		},
		{
			"@type": "Organization",
			"@id": `${home}#publisher`,
			name: SITE.author.name,
			url: SITE.author.url,
			logo: `${base}/${ICONS.png512}`,
			sameAs: [SITE.repo],
		},
		{
			"@type": "WebApplication",
			"@id": `${home}#app`,
			name: SITE.name,
			url: home,
			description: t.description,
			applicationCategory: "DeveloperApplication",
			operatingSystem: "Any",
			isAccessibleForFree: true,
			offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
			image: `${base}/${ICONS.og}`,
		},
		...(page.jsonLd ?? []),
	];
	if (page.crumbs?.length)
		graph.push({
			"@type": "BreadcrumbList",
			itemListElement: [
				{ name: SITE.name, path: pagePath(lang, "") },
				...page.crumbs,
			].map((c, i) => ({
				"@type": "ListItem",
				position: i + 1,
				name: c.name,
				item: `${base}/${c.path}`,
			})),
		});
	// "</" would end the script element early; JSON allows the escaped form.
	return JSON.stringify({
		"@context": "https://schema.org",
		"@graph": graph,
	}).replace(/</g, "\\u003c");
}

export const faqJsonLd = (lang: Lang = "en") => ({
	"@type": "FAQPage",
	mainEntity: dict(lang).faq.map((f) => ({
		"@type": "Question",
		name: f.q,
		acceptedAnswer: { "@type": "Answer", text: f.a },
	})),
});

/**
 * Every crawler may read everything except the API and MCP endpoints. The AI answer crawlers are named on purpose:
 * some sites block them by default, and naming them states the choice. Delete the ones you do not want.
 */
export const ANSWER_CRAWLERS = [
	"OAI-SearchBot",
	"ChatGPT-User",
	"Claude-SearchBot",
	"Claude-User",
	"PerplexityBot",
	"Googlebot",
	"Bingbot",
];

/**
 * The filter links on the home page (?category=, check=, group=, kind=, sort=...) combine into an endless set of URLs, and a
 * crawler that follows them never finishes: GPTBot made 180,000 requests a day (2 a second) and used up the Workers Free
 * limit. Every real page (/, /about, /publish, /listing/<id>) has no query string, so `/*?` keeps crawlers on those. `/?` says
 * the same for the home page's filters to a parser that has no wildcards.
 */
export function robotsTxt(base: string): string {
	const root = new URL(`${base}/`).pathname.replace(/\/$/, "");
	const rules = `Allow: /\nDisallow: ${root}/api/\nDisallow: ${root}/mcp\nDisallow: ${root}/*?\nDisallow: ${root}/?\n`;
	return `${ANSWER_CRAWLERS.map((ua) => `User-agent: ${ua}`).join("\n")}\n${rules}\nUser-agent: *\n${rules}\nSitemap: ${base}/sitemap.xml\n`;
}

/**
 * `paths` are pages that exist only in English. `translated` are pages that also exist in every language (home, about,
 * publish, listings): each is listed once per language, with every language's address as an alternate.
 */
export function sitemapXml(
	base: string,
	paths: string[],
	lastmod: string,
	translated: string[] = [],
) {
	const entry = (path: string, links = "") =>
		`<url><loc>${esc(`${base}/${path}`)}</loc><lastmod>${lastmod}</lastmod>${links}</url>`;
	const english = paths.map((p) => entry(p)).join("");
	const many = translated
		.flatMap((p) => {
			const alts = LANGS.map(
				(l) =>
					`<xhtml:link rel="alternate" hreflang="${l.html}" href="${esc(`${base}/${pagePath(l.code, p)}`)}"/>`,
			);
			alts.push(
				`<xhtml:link rel="alternate" hreflang="x-default" href="${esc(`${base}/${pagePath("en", p)}`)}"/>`,
			);
			return LANGS.map((l) => entry(pagePath(l.code, p), alts.join("")));
		})
		.join("");
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${english}${many}</urlset>\n`;
}

/** llms.txt (llmstxt.org): what the site is and where its useful pages are, for AI assistants. */
export function llmsTxt(
	base: string,
	links: { name: string; path: string; note: string }[],
): string {
	return `# ${SITE.name}\n\n> ${SITE.description}\n\n## Pages\n\n${links
		.map((l) => `- [${l.name}](${base}/${l.path}): ${l.note}`)
		.join("\n")}\n\n## FAQ\n\n${SITE.faq
		.map((f) => `- ${f.q} ${f.a}`)
		.join("\n")}\n\n## Optional\n\n- [Source](${SITE.repo})\n`;
}

export function webManifest(base: string): string {
	const root = new URL(`${base}/`).pathname.replace(/\/$/, "");
	return JSON.stringify(
		{
			name: SITE.name,
			short_name: SITE.name,
			description: SITE.description,
			start_url: `${root}/`,
			scope: `${root}/`,
			display: "standalone",
			background_color: SITE.themeColor.light,
			theme_color: SITE.themeColor.light,
			icons: [
				{ src: `${root}/${ICONS.png192}`, sizes: "192x192", type: "image/png" },
				{ src: `${root}/${ICONS.png512}`, sizes: "512x512", type: "image/png" },
				{
					src: `${root}/${ICONS.maskable}`,
					sizes: "512x512",
					type: "image/png",
					purpose: "maskable",
				},
				{ src: `${root}/${ICONS.svg}`, sizes: "any", type: "image/svg+xml" },
			],
		},
		null,
		2,
	);
}

/** RFC 9116. Expires must be less than a year ahead, so it is written for 180 days from `now`. */
export function securityTxt(base: string, now = new Date()): string {
	const expires = new Date(now.getTime() + 180 * 24 * 3600 * 1000);
	return `Contact: ${SITE.securityContact}\nExpires: ${expires.toISOString().replace(/\.\d+Z$/, "Z")}\nPreferred-Languages: ${SITE.lang}\nCanonical: ${base}/.well-known/security.txt\n`;
}

/**
 * The MCP Server Card (SEP-1649) for the /mcp endpoint, served at /.well-known/mcp-server-card.json and
 * /.well-known/mcp/server-card.json. `base` is the site address without a trailing slash (the one host every other
 * file here is built from), so the card's URLs always match the host that serves it.
 */
export function mcpServerCard(base: string): string {
	return JSON.stringify({
		$schema:
			"https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
		name: "si.flisk/tools",
		title: SITE.name,
		description:
			"Search the Flisk Tools catalog of tools, agent skills and apps, and read one listing.",
		version: "1.0.0",
		websiteUrl: `${base}/`,
		remotes: [{ type: "streamable-http", url: `${base}/mcp` }],
	});
}
