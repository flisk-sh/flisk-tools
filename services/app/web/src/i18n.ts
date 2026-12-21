// Languages. English is the default and lives at the root; each translation lives under its own prefix
// (/pt-br/, /es-ar/, /zh/) and has the same pages: home, about, publish, listing/<id> and a 404. The catalog itself
// (names, one-liners, descriptions, the roadmap's checklist text) is data and stays English, and the view pages
// (Compass, Radar, Lab, ...) are English only. Every translation is machine translated, and the footer says so.
//
// To add a language: add it to LANGS, add its translation file src/i18n/<prefix>.json (the same keys as en.json; a function's text is a template with {0}, {1}, ...), and add it to DICTS.

import en from "./i18n/en.json";
import esAR from "./i18n/es-ar.json";
import ptBR from "./i18n/pt-br.json";
import zh from "./i18n/zh.json";
import { SITE } from "./site";

export type Lang = "en" | "pt-BR" | "es-AR" | "zh";

export interface LangInfo {
	code: Lang;
	/** The path prefix, without slashes: "" for English. */
	prefix: string;
	/** The <html lang> value and the hreflang value. */
	html: string;
	/** og:locale. */
	og: string;
	/** The language's name in itself, for the switcher. */
	label: string;
	/** The short code the header's language pill shows. */
	short: string;
}

export const LANGS: LangInfo[] = [
	{
		code: "en",
		prefix: "",
		html: "en",
		og: "en_US",
		label: "English",
		short: "EN",
	},
	{
		code: "pt-BR",
		prefix: "pt-br",
		html: "pt-BR",
		og: "pt_BR",
		label: "Português (Brasil)",
		short: "PT",
	},
	{
		code: "es-AR",
		prefix: "es-ar",
		html: "es-AR",
		og: "es_AR",
		label: "Español (Argentina)",
		short: "ES",
	},
	{
		code: "zh",
		prefix: "zh",
		html: "zh-Hans",
		og: "zh_CN",
		label: "简体中文",
		short: "中文",
	},
];

export const langInfo = (lang: Lang): LangInfo =>
	LANGS.find((l) => l.code === lang) as LangInfo;

/** The page path in a language: pagePath("pt-BR", "about") is "pt-br/about", pagePath("pt-BR", "") is "pt-br". */
export const pagePath = (lang: Lang, path: string): string =>
	[langInfo(lang).prefix, path].filter(Boolean).join("/");

/** The same page in every language, for hreflang and the switcher. */
export const translationsOf = (path: string): Partial<Record<Lang, string>> =>
	Object.fromEntries(LANGS.map((l) => [l.code, pagePath(l.code, path)]));

export interface FaqItem {
	q: string;
	a: string;
}

export interface Dict {
	html: string;
	tagline: string;
	description: string;
	faq: FaqItem[];
	machineNote: string;
	catalogNote: string;
	// sign-in script (client.ts)
	signOut: string;
	signInFull: string;
	signInShort: string;
	signInTitle: string;
	listingAs: string;
	// layout
	skip: string;
	hook: (n: number, a: number, t: number, s: number, m: number) => string;
	primary: string;
	publish: string;
	about: string;
	theme: string;
	switchTheme: string;
	views: string;
	browse: string;
	language: string;
	footer: (
		name: string,
		repo: string,
		authorUrl: string,
		author: string,
		root: string,
	) => string;
	// kinds
	kinds: Record<string, { label: string; plural: string }>;
	// cards
	archived: string;
	archivedTitle: string;
	maturityTitle: (ring: string) => string;
	rings: Record<string, string>;
	starsRepoTitle: string;
	starsTitle: string;
	repoWord: string;
	byFlisk: string;
	sourceRepo: string;
	// home
	eyebrow: string;
	h1: string;
	searchPlaceholder: string;
	searchAria: string;
	searchBtn: string;
	calloutTitle: string;
	calloutNote: (href: string) => string;
	startAria: string;
	startFind: string;
	startFindSub: (n: number) => string;
	startRole: string;
	startRoleSub: string;
	startLearn: string;
	startLearnSub: string;
	startCompare: string;
	startCompareSub: string;
	typeAria: string;
	all: string;
	withMcp: string;
	facetSummary: string;
	groupAria: string;
	categoryAria: string;
	category: string;
	maturity: string;
	works: string;
	filtersAria: string;
	checks: Record<string, string>;
	noneFor: (q: string) => string;
	noneFilters: string;
	noneTips: (root: string, lroot: string, home: string) => string;
	checkNote: (help: string) => string;
	choosing: string;
	compareTop: (n: number, names: string) => string;
	jumpTo: string;
	results: (n: number, q: string) => string;
	sort: string;
	sortBest: string;
	sortOfficial: string;
	sortStars: string;
	sortEasy: string;
	prev: string;
	next: string;
	pageOf: (p: number, n: number) => string;
	// listing
	openName: (name: string) => string;
	github: string;
	installIt: string;
	skillNote1: string;
	skillNote2: string;
	skillNote3: string;
	typicalInstall: string;
	typicalInstallNote: string;
	sameNameTitle: string;
	sameNameNote: (n: number, name: string) => string;
	wholeRepo: string;
	whatSkill: string;
	whatAppGithub: string;
	whatToolGithub: string;
	whatAppSite: (host: string) => string;
	whatToolSite: (host: string) => string;
	mcpUse: string;
	mcpNote: string;
	mcpRemote: (url: string) => string;
	mcpLocal: (cmd: string) => string;
	mcpRegistry: (id: string) => string;
	mcpConfig: string;
	mcpTools: string;
	factType: string;
	factGroup: string;
	factCategory: string;
	factBy: string;
	factStars: string;
	factStarsRepo: string;
	factLicense: string;
	glance: string;
	gMaturity: string;
	gEasy: string;
	gBig: string;
	gRelease: string;
	gPush: string;
	gCreated: string;
	gAgo: (age: string) => string;
	gStatus: string;
	gArchived: string;
	easyBecause: string;
	bigBecause: string;
	roadmapNote: (fetched: string) => string;
	roadmapFetched: string;
	evidence: string;
	compareWith: (names: string) => string;
	and: string;
	moreIn: (group: string) => string;
	readFromCode: string;
	year: (n: number) => string;
	month: (n: number) => string;
	// publish
	pubTitle: string;
	pubDesc: (name: string) => string;
	pubEyebrow: string;
	pubH1: string;
	pubLede: string;
	pubRules: string;
	pubRulesBody: (roadmap: string) => string;
	pubFill: string;
	pubFillBody: string;
	pubSteps: string;
	pubNoscript: (repo: string) => string;
	pubType: string;
	pubOptApp: string;
	pubOptTool: string;
	pubOptSkill: string;
	pubName: string;
	pubId: string;
	pubTagline: string;
	pubTaglinePh: string;
	pubDescription: string;
	pubGroup: string;
	pubCategory: string;
	pubAddress: string;
	pubRepo: string;
	pubMcpUrl: string;
	pubMcpCmd: string;
	pubSubmit: string;
	pubNeed: string;
	// about
	aboutTitle: string;
	aboutDesc: (name: string, tagline: string) => string;
	aboutEyebrow: string;
	aboutQuestions: string;
	aboutAi: string;
	// 404
	notFoundTitle: string;
	notFoundH1: string;
	notFoundBody: (home: string) => string;
}

/** A count with its singular and plural form: "{0}" is the count. */
interface Plural {
	one: string;
	other: string;
}

/** Fills "{0}", "{1}", ... in a translated string. */
const fill = (text: string, args: unknown[]): string =>
	text.replace(/\{(\d+)\}/g, (_, i) => String(args[Number(i)]));

/** Dict keys whose value is a function of its arguments: the translation holds a template. */
const TEMPLATES = [
	"hook",
	"footer",
	"maturityTitle",
	"calloutNote",
	"startFindSub",
	"noneFor",
	"noneTips",
	"checkNote",
	"compareTop",
	"pageOf",
	"openName",
	"sameNameNote",
	"whatAppSite",
	"whatToolSite",
	"mcpRemote",
	"mcpLocal",
	"mcpRegistry",
	"gAgo",
	"compareWith",
	"moreIn",
	"pubDesc",
	"pubRulesBody",
	"pubNoscript",
	"aboutDesc",
	"notFoundBody",
] as const;

/** Dict keys that depend on a count: the translation holds the singular and the plural. */
const COUNTS = ["year", "month"] as const;

type Raw = Record<string, unknown>;

/** Turns a translation file (plain data, one per language) into the dictionary the pages read. */
function build(raw: Raw, own: Partial<Dict> = {}): Dict {
	const d: Raw = { ...raw, ...own };
	for (const k of TEMPLATES)
		d[k] = (...args: unknown[]) => fill(raw[k] as string, args);
	for (const k of COUNTS) {
		const p = raw[k] as Plural;
		d[k] = (n: number) => fill(n === 1 ? p.one : p.other, [n]);
	}
	d.roadmapNote = (fetched: string) =>
		fill(raw.roadmapNote as string, [
			fetched ? fill(raw.roadmapFetched as string, [fetched]) : "",
		]);
	const r = raw.results as Plural & { forQuery: string };
	d.results = (n: number, q: string) =>
		fill(n === 1 ? r.one : r.other, [n]) + (q ? fill(r.forQuery, [n, q]) : "");
	return d as unknown as Dict;
}

const DICTS: Record<Lang, Dict> = {
	en: build(en, {
		tagline: SITE.tagline,
		description: SITE.description,
		faq: [...SITE.faq],
	}),
	"pt-BR": build(ptBR),
	"es-AR": build(esAR),
	zh: build(zh),
};

export const dict = (lang: Lang = "en"): Dict => DICTS[lang];

/** Which language a URL path (without a leading slash) is in. */
export function langOfPath(path: string): Lang {
	for (const l of LANGS)
		if (l.prefix && (path === l.prefix || path.startsWith(`${l.prefix}/`)))
			return l.code;
	return "en";
}

/** The site root plus the language's prefix: "" and "/pt-br" on a site served at the domain root. */
export const langRoot = (root: string, lang: Lang): string => {
	const prefix = langInfo(lang).prefix;
	return prefix ? `${root}/${prefix}` : root;
};
