// The pages, rendered on the server. The only scripts are signin.js (the GitHub button and the theme toggle) and
// publish.js (the form on /publish). Each page passes its own PageMeta to head(), which writes every SEO tag.
import {
	counts,
	ENTRIES,
	type Entry,
	facets,
	hue,
	iconUrl,
	KINDS,
	kindLabel,
	mcpCommand,
	mcpCount,
	search,
	symbol,
} from "./catalog";
import {
	dict,
	LANGS,
	type Lang,
	langInfo,
	langRoot,
	pagePath,
	translationsOf,
} from "./i18n";
import { jumpLinks } from "./jump";
import { esc, faqJsonLd, head, type PageMeta } from "./seo";
import { SITE } from "./site";
import { STYLE } from "./styles";
import { ageOf, DATA_FETCHED, DX, PARITY, RINGS as RING_DEFS } from "./views";

export type View =
	| "browse"
	| "compass"
	| "radar"
	| "lab"
	| "journeys"
	| "roles"
	| "skills"
	| "ask"
	| "portfolio"
	| "";

const FONTS = `<link rel="preconnect" href="https://api.fontshare.com"><link rel="preconnect" href="https://cdn.fontshare.com" crossorigin><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">`;

export const rootOf = (base: string) =>
	new URL(`${base}/`).pathname.replace(/\/$/, "");
export const color = (name: string) => `--c:hsl(${hue(name)} 70% 58%)`;

export function layout(
	base: string,
	meta: PageMeta,
	body: string,
	view: View = "",
): string {
	const root = rootOf(base);
	const lang = meta.lang ?? "en";
	const t = dict(lang);
	const lroot = langRoot(root, lang);
	const home = lang === "en" ? `${root}/` : lroot;
	// The view pages are English only: from a translation, their tabs say so with lang="en".
	const tab = (id: View, href: string, label: string) =>
		`<a class="view-tab" href="${href}"${view === id ? ' aria-current="page"' : ""}${lang !== "en" && id !== "browse" ? ' hreflang="en" lang="en"' : ""}>${label}</a>`;
	// The language pill: one row per language the site serves. A row goes to this page in that language when the page
	// has a translation, otherwise to that language's home page. The current row is marked for screen readers.
	const langRows = LANGS.map((l) => {
		const current = l.code === lang;
		const path = current ? meta.path : meta.translations?.[l.code];
		const href =
			path !== undefined ? `${root}/${path}` : langRoot(root, l.code) || "/";
		return `<a href="${href}" hreflang="${l.html}" lang="${l.html}"${current ? ' aria-current="true"' : ""}>${esc(l.label)}</a>`;
	}).join("");
	const langPill = `<details class="lang-pick"><summary aria-label="Language"><svg class="lang-globe" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.6 2.8 3.9 6 3.9 9.5s-1.3 6.7-3.9 9.5c-2.6-2.8-3.9-6-3.9-9.5s1.3-6.7 3.9-9.5z"/></svg><span>${esc(langInfo(lang).short)}</span></summary><div class="lang-menu">${langRows}</div></details>`;
	return `<!doctype html><html lang="${t.html}"><head>
${head(base, meta)}
${FONTS}
<style>${STYLE}</style><script defer data-domain="tools.flisk.si" src="https://flisk.sh/a.js"></script><script src="https://flisk.si/assets/bar.js" data-product="Tools" data-icon="flisk-tools" data-accent="#22c55e" data-siblings="Cilytics,Ranker" data-text="Run small web and GitHub tools on your own GitHub, free." defer></script></head><body>
<a class="skip" href="#main">${t.skip}</a>
<header class="site-header"><div class="wrap header-bar"><a class="brand" href="${home}"><img src="${root}/icon.svg" alt="" width="20" height="20"><span>${esc(SITE.name)}</span></a>
<span class="hook">${t.hook(ENTRIES.length, counts("app"), counts("tool"), counts("skill"), mcpCount())}</span>
<nav class="nav" aria-label="${t.primary}"><a href="${lroot}/publish">${t.publish}</a><a class="nav-extra" href="${lroot}/about">${t.about}</a><a class="nav-extra" href="${esc(SITE.repo)}" rel="noopener">GitHub</a>${langPill}<span id="gh-slot"></span><button type="button" class="theme-toggle" id="theme-toggle" aria-label="${t.switchTheme}">${t.theme}</button></nav></div></header>
<main id="main" class="wrap"><nav class="views" aria-label="${t.views}">${tab("browse", home, t.browse)}${tab("compass", `${root}/compass`, "Compass")}${tab("radar", `${root}/radar`, "Radar")}${tab("lab", `${root}/lab`, "Lab")}${tab("journeys", `${root}/journeys`, "Journeys")}${tab("roles", `${root}/roles`, "Roles")}${tab("skills", `${root}/skills`, "Skills")}${tab("ask", `${root}/ask`, "Compare")}${tab("portfolio", `${root}/portfolio`, "Portfolio")}</nav>
${body}</main>
<footer><div class="wrap">${t.footer(esc(SITE.name), esc(SITE.repo), esc(SITE.author.url), esc(SITE.author.name), root)}${lang === "en" ? "" : ` <br><small>${t.machineNote} ${t.catalogNote}</small>`}</div></footer>
<script src="${root}/signin.js" defer></script>
</body></html>`;
}

const kindName = (t: ReturnType<typeof dict>, k: Entry["kind"]) =>
	t.kinds[k]?.label ?? kindLabel(k);

const stars = (n: number) =>
	n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);

/** The listing's MCP server: how to add it to Claude Code or any MCP client, and what it offers. */
/** How to use an agent skill: it is a folder with a SKILL.md that the agent reads. */
function skillInstall(e: Entry, lang: Lang = "en"): string {
	const t = dict(lang);
	const m = /\/blob\/[^/]+\/(.+)\/SKILL\.md$/.exec(e.url);
	const folder = m?.[1] ?? "";
	const safe =
		/^[\w./-]+$/.test(folder) && /^[\w.-]+\/[\w.-]+$/.test(e.repo ?? "");
	const name = folder.split("/").pop() ?? e.id;
	return `<h2>${t.installIt}</h2><p class="note">${t.skillNote1}</p>${safe ? `<p class="note">${t.skillNote2}</p><pre>${esc(`mkdir -p ~/.claude/skills/${name} && curl -fsSL https://raw.githubusercontent.com/${e.repo}/HEAD/${folder}/SKILL.md -o ~/.claude/skills/${name}/SKILL.md`)}</pre><p class="note">${t.skillNote3}</p><pre>${esc(`git clone --depth 1 https://github.com/${e.repo} /tmp/skill-src && cp -r /tmp/skill-src/${folder} ~/.claude/skills/${name}`)}</pre>` : ""}`;
}

/** One plain sentence on what kind of thing a listing is and how a visitor uses it. */
function whatIs(e: Entry, lang: Lang = "en"): string {
	const t = dict(lang);
	let host = "";
	try {
		host = new URL(e.url).hostname;
	} catch {
		host = "";
	}
	if (e.kind === "skill") return t.whatSkill;
	if (host === "github.com")
		return e.kind === "app" ? t.whatAppGithub : t.whatToolGithub;
	return e.kind === "app" ? t.whatAppSite(host) : t.whatToolSite(host);
}

function mcpPanel(e: Entry, lang: Lang = "en"): string {
	const t = dict(lang);
	const m = e.mcp;
	if (!m) return "";
	const where =
		m.transport === "http"
			? t.mcpRemote(esc(m.url ?? ""))
			: t.mcpLocal(esc(m.command ?? ""));
	const json =
		m.transport === "http"
			? `{ "mcpServers": { "${e.id}": { "type": "http", "url": "${m.url}" } } }`
			: `{ "mcpServers": { "${e.id}": { "command": "${(m.command ?? "").split(" ")[0]}", "args": ${JSON.stringify((m.command ?? "").split(" ").slice(1))} } } }`;
	return `<h2>${t.mcpUse} <span class="tag mcp">MCP</span></h2>
<p class="note">${t.mcpNote}</p>
<p>${where}${m.registry ? t.mcpRegistry(esc(m.registry)) : ""}.</p>
<pre>${esc(mcpCommand(e))}</pre>
<p class="note">${t.mcpConfig}</p><pre>${esc(json)}</pre>
${m.tools?.length ? `<p class="note">${t.mcpTools} ${m.tools.map((t) => `<code>${esc(t)}</code>`).join(" ")}</p>` : ""}`;
}

/** The tile at the left of a listing: its letters, with the real logo laid over them once it loads. */
const sym = (e: Entry) => {
	const icon = iconUrl(e);
	return `<span class="sym" aria-hidden="true">${esc(symbol(e))}${icon ? `<img data-ic src="${esc(icon)}" alt="" width="96" height="96" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ""}</span>`;
};

export const card = (
	root: string,
	e: Entry,
	proof?: string,
	lang: Lang = "en",
) => {
	const t = dict(lang);
	return `<li class="card" style="${color(e.group === "Agent skills" ? e.category : e.group)}"><div class="top">${sym(e)}<h3><a href="${root}/listing/${e.id}">${esc(e.name)}</a>${e.kind === "skill" && e.repo ? `<small class="src">${esc(e.repo)}</small>` : ""}</h3></div><p>${esc(e.tagline)}</p>${proof ? `<p class="proof">✓ ${esc(proof)}</p>` : ""}<div class="meta"><span class="g">${esc(kindName(t, e.kind))} · ${esc(e.category)}</span>${e.archived ? `<span class="rk r-hold" title="${t.archivedTitle}">${t.archived}</span>` : ""}${e.ring ? `<span class="rk r-${e.ring}" title="${t.maturityTitle(e.ring)}">${t.rings[e.ring] ?? e.ring}</span>` : ""}${e.mcp ? `<span class="mcp">MCP</span>` : ""}${e.stars ? `<span title="${e.kind === "skill" ? t.starsRepoTitle : t.starsTitle}">★ ${stars(e.stars)}${e.kind === "skill" ? ` ${t.repoWord}` : ""}</span>` : ""}${e.official ? `<span class="by">${t.byFlisk}</span>` : e.kind === "skill" && e.repo ? `<span title="${t.sourceRepo}">${esc(e.repo)}</span>` : e.author ? `<span>@${esc(e.author)}</span>` : ""}</div></li>`;
};

const RING_IDS = ["adopt", "trial", "assess", "hold"];
const RING_FILTERS = ["adopt", "trial", "assess", "hold"];
/** Checks from the roadmap's "easy to use" list that people look for by name. */
const FILTER_CHECKS = [
	{ id: "offline" },
	{ id: "one-command" },
	{ id: "agent-ready" },
	{ id: "cross-platform" },
];

interface Browse {
	q?: string;
	kind?: string;
	group?: string;
	mcp?: boolean;
	ring?: string;
	check?: string;
	category?: string;
	sort?: string;
	page?: number;
}

/** A link to the home page with this search, kept short: empty values are left out. */
export function homeHref(root: string, q: Browse, lang: Lang = "en"): string {
	const p = new URLSearchParams();
	if (q.q) p.set("q", q.q);
	if (q.kind) p.set("kind", q.kind);
	if (q.group) p.set("group", q.group);
	if (q.mcp) p.set("mcp", "1");
	if (q.ring) p.set("ring", q.ring);
	if (q.check) p.set("check", q.check);
	if (q.category) p.set("category", q.category);
	if (q.sort === "stars" || q.sort === "easy") p.set("sort", q.sort);
	if (q.page && q.page > 1) p.set("page", String(q.page));
	const s = p.toString();
	return `${root}${lang === "en" ? "/" : ""}${s ? `?${s}` : ""}`;
}

/**
 * One step of the home page's filters: a link on the plain page, a form button once anything is filtered. The filters
 * combine into an endless set of addresses, and crawlers that ignore robots.txt walked them link by link, each one a
 * Worker request. A button gives them no address to follow, and it works without JavaScript.
 * A step back to the plain page is always a link: that page is a file and costs nothing.
 */
export function filterStep(
	href: string,
	cls: string,
	label: string,
	asLink: boolean,
	attrs = "",
): string {
	const [path = "", query = ""] = href.split("?");
	if (asLink || !query)
		return `<a${cls ? ` class="${cls}"` : ""} href="${esc(href)}"${attrs}>${label}</a>`;
	const fields = [...new URLSearchParams(query)]
		.map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
		.join("");
	return `<form class="step" action="${esc(path)}" method="get">${fields}<button type="submit" class="${cls || "textbtn"}"${attrs}>${label}</button></form>`;
}

export function homePage(
	base: string,
	query: Browse = {},
	lang: Lang = "en",
): string {
	const t = dict(lang);
	const root = rootOf(base);
	const lroot = langRoot(root, lang);
	const home = lang === "en" ? `${root}/` : lroot;
	const kind = KINDS.find((k) => k.id === query.kind)?.id;
	const ring = RING_IDS.includes(query.ring ?? "") ? query.ring : undefined;
	const checks = (query.check ?? "")
		.split(",")
		.filter((k) => FILTER_CHECKS.some((c) => c.id === k));
	const check = checks.length ? checks.join(",") : undefined;
	const category = ENTRIES.some((e) => e.category === query.category)
		? query.category
		: undefined;
	const filtered = Boolean(
		query.q ||
			kind ||
			query.group ||
			query.mcp ||
			ring ||
			check ||
			category ||
			(query.page ?? 1) > 1,
	);
	// A check filter matches many tools, so with no query and no chosen sort, the ones that meet the most checks come first.
	const sortKey: "stars" | "easy" | undefined =
		query.sort === "stars" || query.sort === "easy"
			? query.sort
			: check && !query.q
				? "easy"
				: undefined;
	const base0 = {
		...query,
		kind,
		ring,
		check,
		category,
		sort: sortKey,
	};
	const r = search(base0);
	const f = facets(base0);
	const link = (extra: Browse) =>
		homeHref(
			lroot,
			{
				q: query.q,
				kind,
				group: query.group,
				mcp: query.mcp,
				ring,
				check,
				category,
				// Only a sort the visitor chose: the automatic one would count as one more filter in the address.
				sort: query.sort,
				...extra,
			},
			lang,
		);
	const asLink = !filtered && !sortKey;
	const step = (href: string, cls: string, label: string, attrs = "") =>
		filterStep(href, cls, label, asLink, attrs);
	const sub = (
		href: string,
		label: string,
		n: number | undefined,
		on: boolean,
	) =>
		step(
			href,
			"subtab",
			`${label}${n === undefined ? "" : `<small>${n}</small>`}`,
			on ? ' aria-current="page"' : "",
		);
	const jumps = jumpLinks(query.q, root);
	// Several tools to choose between: offer them side by side (skills and apps have no ring, so they are not compared).
	const rated = r.items.filter((e) => e.ring);
	const topCompare =
		query.q && rated.length >= 3 && r.total >= 4
			? rated.slice(0, 3)
			: undefined;
	const ringCount = (id: string) =>
		query.q ? undefined : facets({ ...base0, ring: id }).total;
	const toggled = (id: string) =>
		(checks.includes(id)
			? checks.filter((k) => k !== id)
			: [...checks, id]
		).join(",") || undefined;
	// An active chip shows what is on screen; an inactive one shows what clicking it would find.
	const checkCount = (id: string) =>
		query.q
			? undefined
			: checks.includes(id)
				? f.total
				: facets({ ...base0, check: toggled(id) }).total;
	const filterRow = `<nav class="subtabs filters" aria-label="${t.filtersAria}"><span class="flabel">${t.maturity}</span>${RING_FILTERS.map((x) => sub(link({ ring: ring === x ? undefined : x }), esc(t.rings[x] ?? x), ringCount(x), ring === x)).join("")}<span class="flabel">${t.works}</span>${FILTER_CHECKS.map((c) => sub(link({ check: toggled(c.id) }), esc(t.checks[c.id] ?? c.id), checkCount(c.id), checks.includes(c.id))).join("")}</nav>`;
	const none = `<div class="empty"><p><b>${query.q ? t.noneFor(esc(query.q)) : t.noneFilters}</b></p><ul>${t.noneTips(root, lroot, home)}</ul></div>`;
	return layout(
		base,
		{
			path: pagePath(lang, ""),
			title: `${SITE.name}: ${t.tagline}`,
			description: t.description,
			noindex: filtered,
			lang,
			translations: translationsOf(""),
		},
		`<section class="hero"><p class="eyebrow">${t.eyebrow}</p><h1>${t.h1}</h1>
<p class="lede">${esc(t.description)}</p>
<form class="search" role="search" action="${home}" method="get"><input type="search" name="q" value="${esc(query.q ?? "")}" placeholder="${t.searchPlaceholder}" aria-label="${t.searchAria}">${kind ? `<input type="hidden" name="kind" value="${kind}">` : ""}<button type="submit">${t.searchBtn}</button></form>
<div class="callout"><b>${t.calloutTitle}</b><code>claude mcp add --transport http flisk-tools ${esc(base)}/mcp</code><small>${t.calloutNote(`${lroot}/listing/flisk-tools`)}</small></div></section>
${filtered ? "" : `<section class="start" aria-label="${t.startAria}"><a href="${home}?q=docker"><b>${t.startFind}</b><small>${t.startFindSub(counts("tool"))}</small></a><a href="${root}/roles"><b>${t.startRole}</b><small>${t.startRoleSub}</small></a><a href="${root}/journeys"><b>${t.startLearn}</b><small>${t.startLearnSub}</small></a><a href="${root}/ask?q=yarn+vs+pnpm+vs+bun"><b>${t.startCompare}</b><small>${t.startCompareSub}</small></a></section>`}
<nav class="subtabs" aria-label="${t.typeAria}">${sub(link({ kind: undefined }), t.all, f.total, !kind)}${KINDS.map((k) => sub(link({ kind: k.id }), esc(t.kinds[k.id]?.plural ?? k.plural), f.kinds[k.id] ?? 0, kind === k.id)).join("")}${sub(link({ mcp: !query.mcp, kind: undefined }), t.withMcp, facets({ ...base0, mcp: true }).total, Boolean(query.mcp))}</nav>
<details class="facetbox"${query.q || query.group || ring || check || category ? " open" : ""}><summary>${t.facetSummary}</summary><nav class="subtabs" aria-label="${t.groupAria}">${f.groups.map((g) => sub(link({ group: g.name }), esc(g.name), g.count, query.group === g.name)).join("")}</nav>
${
	f.categories.length > 1
		? `<nav class="subtabs" aria-label="${t.categoryAria}"><span class="flabel">${t.category}</span>${f.categories
				.slice(0, 14)
				.map((c) =>
					sub(
						link({ category: category === c.name ? undefined : c.name }),
						`${esc(c.name)}${category === c.name ? " ×" : ""}`,
						c.count,
						category === c.name,
					),
				)
				.join("")}</nav>`
		: ""
}
${filterRow}</details>
${category ? `<div class="jumps"><span class="flabel">${t.category}</span>${step(link({ category: undefined }), "chip2", `${esc(category)} ×`)}</div>` : ""}
${check ? `<p class="note">${t.checkNote(esc(DX.criteria.find((c) => c.id === check)?.help ?? ""))}</p>` : ""}
${topCompare ? `<p class="jumps"><span class="flabel">${t.choosing}</span><a class="chip2 jump-compare" href="${root}/ask?q=${encodeURIComponent(topCompare.map((x) => x.name).join(" vs "))}">${t.compareTop(topCompare.length, topCompare.map((x) => esc(x.name)).join(", "))}</a></p>` : ""}
${jumps.length ? `<p class="jumps"><span class="flabel">${t.jumpTo}</span>${jumps.map((j) => `<a class="chip2 jump-${j.kind}" href="${esc(j.href)}">${esc(j.label)}</a>`).join("")}</p>` : ""}
<div class="count">${t.results(r.total, query.q ? esc(query.q) : "")} · ${t.sort}: ${(
			[
				[undefined, query.q ? t.sortBest : t.sortOfficial],
				["stars", t.sortStars],
				["easy", t.sortEasy],
			] as const
		)
			.map(([k, label]) =>
				sortKey === k ? `<b>${label}</b>` : step(link({ sort: k }), "", label),
			)
			.join(" · ")}</div>
${r.items.length ? `<ul class="grid">${r.items.map((e) => card(lroot, e, checks.length ? checks.map((k) => t.checks[k]).join(" · ") : undefined, lang)).join("")}</ul>` : none}
<div class="pager"><span>${r.page > 1 ? step(link({ page: r.page - 1 }), "", t.prev) : ""}</span><span>${t.pageOf(r.page, r.pages)}</span><span>${r.page < r.pages ? step(link({ page: r.page + 1 }), "", t.next) : ""}</span></div>`,
		"browse",
	);
}

/** The Lab: every listing as an element tile in a periodic table, one block per group (or per category when a kind has one group). */
export function labPage(base: string, kindParam?: string): string {
	const root = rootOf(base);
	const kind = KINDS.find((k) => k.id === kindParam)?.id ?? "tool";
	const items = ENTRIES.filter((e) => e.kind === kind);
	const byGroup = new Set(items.map((e) => e.group)).size > 1;
	const blocks = new Map<string, Entry[]>();
	for (const e of items) {
		const key = byGroup ? e.group : e.category;
		blocks.set(key, [...(blocks.get(key) ?? []), e]);
	}
	let d = 0;
	const tile = (e: Entry, i: number) => {
		const sym = symbol(e);
		d += 6;
		return `<a class="tile" href="${root}/listing/${e.id}" title="${esc(`${e.name}: ${e.tagline}`)}" style="--d:${Math.min(d, 900)}ms"><span class="t-n">${i + 1}</span>${e.license ? `<span class="t-lic">${esc(e.license.slice(0, 4))}</span>` : ""}<span class="t-sym">${esc(sym)}</span><span class="t-name">${esc(e.name)}</span></a>`;
	};
	return layout(
		base,
		{
			path: "lab",
			title: `Lab: every ${kindLabel(kind).toLowerCase()} as an element`,
			description:
				`${items.length} ${kindLabel(kind).toLowerCase()}s from ${SITE.name} laid out like a periodic table, one block per ${byGroup ? "family" : "category"}. Click a tile to open it.`.slice(
					0,
					160,
				),
			noindex: kind !== "tool",
			crumbs: [{ name: "Lab", path: "lab" }],
		},
		`<section class="hero"><p class="eyebrow">Lab</p><h1>The store as a <em>periodic table</em></h1>
<p class="lede">Every tile is a listing, ordered by stars inside its block. Hover for the one-liner, click to open it.</p></section>
<nav class="subtabs" aria-label="Type">${KINDS.map((k) => `<a class="subtab" href="${root}/lab?kind=${k.id}"${kind === k.id ? ' aria-current="page"' : ""}>${esc(k.plural)}<small>${counts(k.id)}</small></a>`).join("")}</nav>
<div class="lab">${[...blocks]
			.map(
				([name, list]) =>
					`<section class="lab-block" style="${color(name)}"><h3>${esc(name)} <small>${list.length}</small></h3><div class="lab-grid">${list.map((e, i) => tile(e, i)).join("")}</div></section>`,
			)
			.join("")}</div>
<p class="legend">Number: rank in its block · top right: license · symbol: first letters of the name</p>`,
		"lab",
	);
}

/** What a visitor weighs a tool by: maturity ring, how easy, how big-system ready, and the checks it meets. */
function glance(e: Entry, lang: Lang = "en"): string {
	if (!e.ring) return "";
	const t = dict(lang);
	const ring = RING_DEFS.find((r) => r.id === e.ring);
	const met = (e.dx ?? [])
		.map((id) => DX.criteria.find((c) => c.id === id))
		.filter(Boolean);
	const big = (e.parity ?? [])
		.map((id) => PARITY.criteria.find((c) => c.id === id))
		.filter(Boolean);
	return `<h2>${t.glance}</h2><dl class="facts"><dt>${t.gMaturity}</dt><dd><span class="rk r-${e.ring}">${esc(lang === "en" ? (ring?.label ?? e.ring) : (t.rings[e.ring] ?? e.ring))}</span>: ${esc(ring?.help ?? "")}</dd><dt>${t.gEasy}</dt><dd>${(e.dx?.length ?? 0) * 10} / 100</dd><dt>${t.gBig}</dt><dd>${(e.parity?.length ?? 0) * 10} / 100</dd>${e.version ? `<dt>${t.gRelease}</dt><dd>${esc(e.version.replace(/^.*\//, ""))}${e.release ? `, ${esc(e.release)}` : ""}</dd>` : ""}${e.pushed ? `<dt>${t.gPush}</dt><dd>${esc(e.pushed)}</dd>` : ""}${e.created ? `<dt>${t.gCreated}</dt><dd>${esc(e.created)} (${esc(t.gAgo(ageOf(e.created, Date.now(), t)))})</dd>` : ""}${e.archived ? `<dt>${t.gStatus}</dt><dd><span class="rk r-hold">${t.archived}</span>: ${t.gArchived}</dd>` : ""}</dl>
${met.length ? `<p class="note">${t.easyBecause} ${met.map((c) => (c?.id === "offline" ? `${esc(t.checks.offline)} (${esc((c.help ?? "").replace(/\.$/, "").toLowerCase())})` : esc(c?.label ?? ""))).join(" · ")}</p>` : ""}${big.length ? `<p class="note">${t.bigBecause} ${big.map((c) => esc(c?.label ?? "")).join(" · ")}</p>` : ""}<p class="note">${t.roadmapNote(DATA_FETCHED ? esc(DATA_FETCHED) : "")}${e.evidence ? ` <a href="${esc(e.evidence)}" rel="noopener">${t.evidence}</a>.` : ""}</p>`;
}

export function listingPage(base: string, e: Entry, lang: Lang = "en"): string {
	const t = dict(lang);
	const root = rootOf(base);
	const lroot = langRoot(root, lang);
	const path = pagePath(lang, `listing/${e.id}`);
	const related = search({ group: e.group })
		.items.filter((x) => x.id !== e.id)
		.slice(0, 6);
	// Several repositories publish a skill with the same name; say so, and say how to tell them apart.
	const sameName =
		e.kind === "skill"
			? ENTRIES.filter(
					(x) => x.kind === "skill" && x.name === e.name && x.id !== e.id,
				)
			: [];
	const similar = search({ category: e.category, kind: e.kind })
		.items.filter((x) => x.id !== e.id && x.ring)
		.slice(0, 2);
	return layout(
		base,
		{
			path,
			title: `${e.name}: ${kindName(t, e.kind)}, ${e.group}`.slice(0, 60),
			description: `${e.tagline}. ${e.description}`.slice(0, 160),
			crumbs: [{ name: e.name, path }],
			lang,
			translations: translationsOf(`listing/${e.id}`),
		},
		`<section class="detail" style="${color(e.group === "Agent skills" ? e.category : e.group)}">${sym(e)}<div><p class="eyebrow">${esc(kindName(t, e.kind))} · ${esc(e.category)}</p><h1>${esc(e.name)}</h1><p class="lede">${esc(e.tagline)}</p><p class="note">${esc(whatIs(e, lang))}</p><p><a class="cta" href="${esc(e.url)}" rel="noopener">${esc(t.openName(e.name))}</a>${e.repo ? ` <a class="cta alt" href="https://github.com/${esc(e.repo)}" rel="noopener">GitHub</a>` : ""}</p></div></section>
<p style="max-width:46rem">${esc(e.description)}</p>
${e.kind === "skill" ? skillInstall(e, lang) : ""}
${e.install ? `<h2>${t.typicalInstall}</h2><pre>${esc(e.install)}</pre><p class="note">${t.typicalInstallNote}</p>` : ""}
${sameName.length ? `<h2>${t.sameNameTitle}</h2><p class="note">${t.sameNameNote(sameName.length + 1, esc(e.name))}</p><ul class="verdict">${sameName.map((x) => `<li><a href="${lroot}/listing/${x.id}">${esc(x.repo ?? x.id)}</a>${x.stars ? ` <span class="note">★ ${stars(x.stars)} ${t.wholeRepo}</span>` : ""}: ${esc(x.tagline)}</li>`).join("")}</ul>` : ""}
${e.mcp ? mcpPanel(e, lang) : ""}
<dl class="facts"><dt>${t.factType}</dt><dd>${esc(kindName(t, e.kind))}</dd><dt>${t.factGroup}</dt><dd><a href="${esc(homeHref(lroot, { group: e.group }, lang))}">${esc(e.group)}</a></dd><dt>${t.factCategory}</dt><dd><a href="${esc(homeHref(lroot, { category: e.category }, lang))}">${esc(e.category)}</a></dd>${e.author ? `<dt>${t.factBy}</dt><dd><a href="https://github.com/${esc(e.author)}" rel="noopener">@${esc(e.author)}</a>${e.official ? " (Flisk)" : ""}</dd>` : ""}${e.stars ? `<dt>${e.kind === "skill" ? t.factStarsRepo : t.factStars}</dt><dd>${e.stars.toLocaleString("en-US")}${e.repo ? ` <span class="note">(${esc(e.repo)})</span>` : ""}</dd>` : ""}${e.license ? `<dt>${t.factLicense}</dt><dd>${esc(e.license)}</dd>` : ""}</dl>
${glance(e, lang)}
${similar.length >= 1 && e.ring ? `<p><a class="cta alt" href="${root}/ask?q=${encodeURIComponent([e.name, ...similar.map((s) => s.name)].join(" vs "))}">${t.compareWith(similar.map((s) => esc(s.name)).join(` ${t.and} `))}</a></p>` : ""}
${related.length ? `<h2>${t.moreIn(esc(e.group))}</h2><ul class="grid">${related.map((x) => card(lroot, x, undefined, lang)).join("")}</ul>` : ""}
<h2>${t.readFromCode}</h2><pre>curl '${esc(base)}/api/tools/${e.id}'</pre>`,
		"browse",
	);
}

export function publishPage(base: string, lang: Lang = "en"): string {
	const t = dict(lang);
	const root = rootOf(base);
	return layout(
		base,
		{
			path: pagePath(lang, "publish"),
			title: t.pubTitle,
			description: t.pubDesc(SITE.name).slice(0, 160),
			crumbs: [{ name: t.publish, path: pagePath(lang, "publish") }],
			lang,
			translations: translationsOf("publish"),
		},
		`<div class="prose"><p class="eyebrow">${t.pubEyebrow}</p><h1>${t.pubH1}</h1>
<p class="lede">${t.pubLede}</p>
<details open><summary>${t.pubRules}</summary><p class="note">${t.pubRulesBody("https://github.com/flisk-sh/roadmap")}</p></details>
<details open><summary>${t.pubFill}</summary><p class="note">${t.pubFillBody}</p><pre>{"kind":"tool","id":"link-checker","name":"Link Checker","tagline":"Find the broken links on a page","description":"Paste a page address and get every broken link on it.","group":"Web","category":"Quality","url":"https://example.com"}</pre></details>
<ol class="steps">${t.pubSteps}</ol>
<noscript><p>${t.pubNoscript(esc(SITE.repo))}</p></noscript>
<form id="pub" hidden data-repo="${esc(SITE.repo)}">
<p id="who" class="note"></p>
<label>${t.pubType} <select name="kind"><option value="app">${t.pubOptApp}</option><option value="tool">${t.pubOptTool}</option><option value="skill">${t.pubOptSkill}</option></select></label>
<label>${t.pubName} <input name="name" maxlength="60" required placeholder="Link Checker"></label>
<label>${t.pubId} <input name="id" maxlength="60" required pattern="[a-z0-9][a-z0-9\\-]{0,60}" placeholder="link-checker"></label>
<label>${t.pubTagline} <input name="tagline" maxlength="120" required placeholder="${t.pubTaglinePh}"></label>
<label>${t.pubDescription} <textarea name="description" maxlength="600" rows="4" required></textarea></label>
<label>${t.pubGroup} <input name="group" maxlength="40" required placeholder="Web" list="dl-groups"></label>
<label>${t.pubCategory} <input name="category" maxlength="40" required placeholder="Quality" list="dl-cats"></label>
<label>${t.pubAddress} <input name="url" type="url" required placeholder="https://example.com"></label>
<label>${t.pubRepo} <input name="repo" placeholder="you/link-checker"></label>
<label>${t.pubMcpUrl} <input name="mcp_url" type="url" placeholder="https://example.com/mcp"></label>
<label>${t.pubMcpCmd} <input name="mcp_command" maxlength="120" placeholder="npx -y @you/your-mcp"></label>
<datalist id="dl-groups">${[...new Set(ENTRIES.map((x) => x.group))].map((g) => `<option value="${esc(g)}">`).join("")}</datalist><datalist id="dl-cats">${[
			...new Set(ENTRIES.map((x) => x.category)),
		]
			.slice(0, 120)
			.map((g) => `<option value="${esc(g)}">`)
			.join("")}</datalist>
<button type="submit">${t.pubSubmit}</button></form>
<p id="need" class="note">${t.pubNeed}</p></div>
<script src="${root}/publish.js" defer></script>`,
	);
}

export function aboutPage(base: string, lang: Lang = "en"): string {
	const t = dict(lang);
	return layout(
		base,
		{
			path: pagePath(lang, "about"),
			title: t.aboutTitle,
			description: t.aboutDesc(SITE.name, t.tagline).slice(0, 160),
			jsonLd: [faqJsonLd(lang)],
			crumbs: [{ name: t.about, path: pagePath(lang, "about") }],
			lang,
			translations: translationsOf("about"),
		},
		`<div class="prose"><p class="eyebrow">${t.aboutEyebrow}</p><h1>${esc(SITE.name)}</h1>
<p class="lede">${esc(t.description)}</p>
<h2>${t.aboutQuestions}</h2>
<dl>${t.faq.map((f) => `<dt>${esc(f.q)}</dt><dd>${esc(f.a)}</dd>`).join("")}</dl>
<h2>${t.aboutAi}</h2>
<pre>claude mcp add --transport http ${esc(SITE.name.toLowerCase().replace(/ /g, "-"))} ${esc(base)}/mcp</pre></div>`,
	);
}

export function notFoundPage(base: string, lang: Lang = "en"): string {
	const t = dict(lang);
	const root = rootOf(base);
	const home = lang === "en" ? `${root}/` : langRoot(root, lang);
	return `<!doctype html><html lang="${t.html}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t.notFoundTitle} · ${esc(SITE.name)}</title><meta name="robots" content="noindex">
<style>body{font:1rem/1.5 system-ui,sans-serif;max-width:42rem;margin:15vh auto;padding:0 1.5rem;color:#18181b;background:#fff}a{color:#166534}@media(prefers-color-scheme:dark){body{color:#fafafa;background:#18181b}a{color:#86efac}}</style>
</head><body><main><h1>${t.notFoundH1}</h1><p>${t.notFoundBody(home)}</p></main></body></html>`;
}

export function ratePage(base: string): string {
	const root = rootOf(base);
	const scale = (name: string) =>
		`<div class="scale" role="radiogroup" aria-label="${name}"><span class="note">Strongly disagree</span>${[1, 2, 3, 4, 5, 6, 7].map((n) => `<label><input type="radio" name="${name === "capabilities" ? "c" : "e"}" value="${n}" required><span>${n}</span></label>`).join("")}<span class="note">Strongly agree</span></div>`;
	return layout(
		base,
		{
			path: "rate",
			title: "Rate this site: two questions",
			description:
				`Two questions, 30 seconds: does ${SITE.name} meet your needs and is it easy to use? Your answer opens a prefilled GitHub issue.`.slice(
					0,
					160,
				),
			noindex: true,
		},
		`<div class="prose"><p class="eyebrow">Rate this site</p><h1>Two questions, <em>thirty seconds</em></h1>
<p class="lede">This is UMUX-Lite, a standard short usability survey. Your answers open a prefilled GitHub issue; press Submit there. Nothing is stored here, and you need a GitHub account to submit.</p>
<form id="rate" action="${root}/umux" method="get">
<fieldset><legend>1. This site's capabilities meet my requirements.</legend>${scale("capabilities")}</fieldset>
<fieldset><legend>2. This site is easy to use.</legend>${scale("easy")}</fieldset>
<label>What would make it better? (optional) <textarea name="note" maxlength="600" rows="3" placeholder="The one thing you could not find or that confused you"></textarea></label>
<button type="submit">Open the GitHub issue</button></form></div>`,
	);
}
