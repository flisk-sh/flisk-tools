import { describe, expect, it } from "bun:test";
import { createApp } from "../src/app";
import { ENTRIES } from "../src/catalog";
import { LANG_PILL_JS } from "../src/client";
import { dict, LANGS, langOfPath, pagePath } from "../src/i18n";
import { buttonTargets } from "./filter-buttons";

const app = createApp({
	publicUrl: "https://tool.test/",
	builtAt: new Date("2026-10-28"),
});
const get = async (path: string) => {
	const res = await app.request(path);
	return { res, html: await res.text() };
};
const attr = (html: string, re: RegExp) => html.match(re)?.[1];
const SHARED = [
	["", "/"],
	["about", "/about"],
	["publish", "/publish"],
	["listing/readme-score", "/listing/readme-score"],
] as const;
const TRANSLATIONS = LANGS.filter((l) => l.prefix);

describe("languages", () => {
	it("are Brazilian Portuguese, Argentine Spanish and Chinese next to English", () => {
		expect(LANGS.map((l) => l.html)).toEqual([
			"en",
			"pt-BR",
			"es-AR",
			"zh-Hans",
		]);
		expect(LANGS.map((l) => l.og)).toEqual([
			"en_US",
			"pt_BR",
			"es_AR",
			"zh_CN",
		]);
		expect(pagePath("pt-BR", "")).toBe("pt-br");
		expect(pagePath("es-AR", "listing/x")).toBe("es-ar/listing/x");
		expect(pagePath("en", "about")).toBe("about");
		expect(langOfPath("pt-br/about")).toBe("pt-BR");
		expect(langOfPath("es-ar")).toBe("es-AR");
		expect(langOfPath("pt-brasil")).toBe("en");
		expect(pagePath("zh", "about")).toBe("zh/about");
		expect(langOfPath("zh")).toBe("zh");
		expect(langOfPath("zh/listing/x")).toBe("zh");
		expect(langOfPath("zhuang")).toBe("en");
	});

	it("keep the search and description lengths that search results show whole", () => {
		for (const l of LANGS) {
			const t = dict(l.code);
			expect(t.tagline.length).toBeLessThanOrEqual(70);
			// Chinese packs far more into a character than the alphabetic languages do.
			expect(t.description.length).toBeGreaterThanOrEqual(
				l.code === "zh" ? 50 : 110,
			);
			expect(t.description.length).toBeLessThanOrEqual(220);
			expect(t.faq).toHaveLength(5);
		}
	});

	it("speak Argentine Spanish (voseo) and Brazilian Portuguese", () => {
		const es = dict("es-AR");
		expect(es.searchBtn).toBe("Buscar");
		expect(es.calloutTitle).toBe("Usá esta tienda desde tu IA");
		expect(es.pubSubmit).not.toMatch(/\bhaz\b|\bpulsa\b/);
		expect(dict("pt-BR").skip).toBe("Pular para o conteúdo");
		expect(dict("zh").skip).toBe("跳到内容");
		expect(dict("zh").signInFull).toBe("使用 GitHub 登录");
	});
});

describe.each(TRANSLATIONS)("$html pages", (l) => {
	describe.each(SHARED)("%s", (path, url) => {
		const at = `/${l.prefix}${path ? `/${path}` : ""}`;
		void url;

		it("exist, in their own language, with their own canonical", async () => {
			const { res, html } = await get(at);
			expect(res.status).toBe(200);
			expect(html).toContain(`<html lang="${l.html}">`);
			expect(attr(html, /<link rel="canonical" href="([^"]+)"/)).toBe(
				`https://tool.test${at}`,
			);
			expect(html).toContain(`<meta property="og:locale" content="${l.og}">`);
			expect(html.match(/<title>/g)).toHaveLength(1);
			expect(html.match(/<h1[ >]/g)).toHaveLength(1);
			expect(html).toContain(dict(l.code).skip);
			expect(html).toContain(dict(l.code).machineNote);
		});

		it("list every language as a reciprocal hreflang alternate, with English as x-default", async () => {
			const { html } = await get(at);
			for (const x of LANGS) {
				const href = `https://tool.test/${pagePath(x.code, path)}`;
				expect(html).toContain(
					`<link rel="alternate" hreflang="${x.html}" href="${href}">`,
				);
			}
			expect(html).toContain(
				`<link rel="alternate" hreflang="x-default" href="https://tool.test/${path}">`,
			);
		});

		it("offer a switch to the other languages and never redirect by browser language", async () => {
			const res = await app.request(at, {
				headers: { "accept-language": "en-US,en;q=0.9" },
			});
			expect(res.status).toBe(200);
			const html = await res.text();
			for (const x of LANGS.filter((o) => o.code !== l.code))
				expect(html).toContain(
					`href="/${pagePath(x.code, path)}" hreflang="${x.html}" lang="${x.html}">${x.label}</a>`,
				);
		});
	});

	it("has JSON-LD in the page language, with a FAQ in that language on /about", async () => {
		const { html } = await get(`/${l.prefix}/about`);
		const json = attr(
			html,
			/<script type="application\/ld\+json">(.+?)<\/script>/s,
		);
		const ld = JSON.parse(json as string) as {
			"@graph": {
				"@type": string;
				inLanguage?: string;
				mainEntity?: { name: string }[];
			}[];
		};
		expect(ld["@graph"].find((n) => n["@type"] === "WebSite")?.inLanguage).toBe(
			l.html,
		);
		const faq = ld["@graph"].find((n) => n["@type"] === "FAQPage");
		expect(faq?.mainEntity?.map((q) => q.name)).toEqual(
			dict(l.code).faq.map((f) => f.q),
		);
		expect(html).toContain(dict(l.code).faq[0]?.q as string);
	});

	it("keep their links inside the language, and the English-only views say so", async () => {
		const { html } = await get(`/${l.prefix}`);
		expect(html).toContain(`href="/${l.prefix}/publish"`);
		expect(html).toContain(`href="/${l.prefix}/about"`);
		expect(html).toContain(`href="/${l.prefix}/listing/`);
		expect(html).not.toMatch(/href="\/listing\//);
		expect(html).toContain(
			'<a class="view-tab" href="/compass" hreflang="en" lang="en">Compass</a>',
		);
		expect(html).toContain(`<a class="subtab" href="/${l.prefix}?kind=tool"`);
	});

	it("search and filter links stay in the language and in the address", async () => {
		const { res, html } = await get(`/${l.prefix}?q=docker&kind=tool`);
		expect(res.status).toBe(200);
		expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
		expect(html).toContain('<meta name="robots" content="noindex">');
		expect(html).toContain(`action="/${l.prefix}"`);
		const targets = buttonTargets(html);
		expect(targets.length).toBeGreaterThan(5);
		for (const t of targets)
			expect(t.startsWith(`/${l.prefix}?q=docker`)).toBe(true);
		expect(html).not.toContain(`href="/${l.prefix}/?`);
	});

	it("show the listing chrome in the language and the data as it is", async () => {
		const entry = ENTRIES.find((e) => e.id === "readme-score");
		const { html } = await get(`/${l.prefix}/listing/readme-score`);
		const t = dict(l.code);
		expect(html).toContain(t.openName(entry?.name as string));
		expect(html).toContain(t.readFromCode);
		expect(html).toContain(entry?.tagline as string);
	});

	it("answer an unknown listing and an unknown page with a 404 in the language", async () => {
		for (const path of [`/${l.prefix}/listing/nope`, `/${l.prefix}/nope`]) {
			const { res, html } = await get(path);
			expect(res.status).toBe(404);
			expect(html).toContain(`<html lang="${l.html}">`);
			expect(html).toContain(dict(l.code).notFoundH1);
		}
		expect((await get("/nope")).html).toContain("<h1>Page not found</h1>");
	});

	it("redirect a trailing slash to the canonical address", async () => {
		const res = await app.request(`/${l.prefix}/`);
		expect(res.status).toBe(301);
		expect(res.headers.get("location")).toBe(`https://tool.test/${l.prefix}`);
	});
});

describe("English pages", () => {
	it("stay the default, at the root, and point at the translations", async () => {
		const { html } = await get("/");
		expect(html).toContain('<html lang="en">');
		expect(html).toContain('<link rel="canonical" href="https://tool.test/">');
		expect(html).toContain(
			'<link rel="alternate" hreflang="x-default" href="https://tool.test/">',
		);
		expect(html).toContain(
			'<link rel="alternate" hreflang="pt-BR" href="https://tool.test/pt-br">',
		);
		expect(html).toContain(
			'<link rel="alternate" hreflang="es-AR" href="https://tool.test/es-ar">',
		);
		expect(html).toContain(
			'hreflang="pt-BR" lang="pt-BR">Português (Brasil)</a>',
		);
		expect(html).toContain(
			'<link rel="alternate" hreflang="zh-Hans" href="https://tool.test/zh">',
		);
		expect(html).not.toContain(dict("pt-BR").machineNote);
		expect(html).not.toContain(dict("zh").machineNote);
	});

	it("list every language in the pill on an English-only page, with the translations' home pages", async () => {
		const { html } = await get("/radar");
		// The pill still lists every language, but the translations of an English-only page go to their home pages.
		expect(html).toContain(
			'<a href="/pt-br" hreflang="pt-BR" lang="pt-BR">Português (Brasil)</a>',
		);
		expect(html).not.toContain("/pt-br/radar");
		expect(html).toContain('<html lang="en">');
	});
});

describe("language pill", () => {
	const pill = (html: string) =>
		html.match(/<details class="lang-pick">([\s\S]*?)<\/details>/)?.[1] ?? "";
	const rows = (html: string) =>
		[
			...pill(html).matchAll(
				/<a href="([^"]*)" hreflang="([^"]+)" lang="([^"]+)"( aria-current="true")?>([^<]+)<\/a>/g,
			),
		].map((m) => ({
			href: m[1],
			hreflang: m[2],
			current: m[4] !== undefined,
			label: m[5],
		}));

	it("is a real details/summary labelled Language, showing the current short label", async () => {
		const { html } = await get("/about");
		expect(html).toContain(
			'<details class="lang-pick"><summary aria-label="Language">',
		);
		expect(pill(html)).toContain("<span>EN</span>");
		const pt = await get("/pt-br/about");
		expect(pill(pt.html)).toContain("<span>PT</span>");
		const es = await get("/es-ar/about");
		expect(pill(es.html)).toContain("<span>ES</span>");
		const zh = await get("/zh/about");
		expect(pill(zh.html)).toContain("<span>中文</span>");
	});

	it("lists exactly this site's languages, English first, each in its own name", async () => {
		const { html } = await get("/about");
		expect(rows(html).map((r) => [r.hreflang, r.label])).toEqual(
			LANGS.map((l) => [l.html, l.label]),
		);
	});

	it("marks only the current language with aria-current", async () => {
		for (const l of LANGS) {
			const { html } = await get(`/${l.prefix}/about`.replace("//", "/"));
			const current = rows(html).filter((r) => r.current);
			expect(current.map((r) => r.hreflang)).toEqual([l.html]);
		}
	});

	it("links each row to the same page in that language, or to its home page", async () => {
		const { html } = await get("/about");
		expect(rows(html).map((r) => r.href)).toEqual([
			"/about",
			"/pt-br/about",
			"/es-ar/about",
			"/zh/about",
		]);
		const radar = await get("/radar");
		expect(rows(radar.html).map((r) => r.href)).toEqual([
			"/radar",
			"/pt-br",
			"/es-ar",
			"/zh",
		]);
	});

	it("is not a redirect by browser language", async () => {
		const res = await app.request("/", {
			headers: { "accept-language": "pt-BR,pt;q=0.9" },
		});
		expect(res.status).toBe(200);
		expect(res.headers.get("location")).toBeNull();
		expect(await res.text()).toContain('<html lang="en">');
	});
});

describe("sitemap.xml", () => {
	it("lists each shared page once per language, each with every alternate", async () => {
		const xml = await (await app.request("/sitemap.xml")).text();
		for (const x of LANGS) {
			expect(xml).toContain(
				`<loc>https://tool.test/${pagePath(x.code, "about")}</loc>`,
			);
			expect(xml).toContain(
				`<xhtml:link rel="alternate" hreflang="${x.html}" href="https://tool.test/${pagePath(x.code, "about")}"/>`,
			);
		}
		expect(xml).toContain(
			'<xhtml:link rel="alternate" hreflang="x-default" href="https://tool.test/about"/>',
		);
		expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
		expect(xml).toContain("<loc>https://tool.test/radar</loc>");
		expect(xml).not.toContain("pt-br/radar");
	});
});

describe("language pill behaviour", () => {
	// A stub document: the pill's <details>, its summary and the document's listeners, with no real DOM.
	const stub = (open: boolean) => {
		const listeners: Record<string, ((e: unknown) => void)[]> = {};
		let focused = 0;
		const summary = {
			focus() {
				focused++;
			},
		};
		const inside = { id: "inside" };
		const lp = {
			open,
			contains: (node: unknown) => node === inside,
			querySelector: (sel: string) => (sel === "summary" ? summary : null),
		};
		const doc = {
			querySelector: (sel: string) => (sel === ".lang-pick" ? lp : null),
			addEventListener: (type: string, fn: (e: unknown) => void) => {
				listeners[type] = [...(listeners[type] ?? []), fn];
			},
		};
		const fire = (type: string, e: Record<string, unknown>) => {
			for (const fn of listeners[type] ?? []) fn(e);
		};
		return { doc, lp, inside, fire, focused: () => focused, listeners };
	};
	const install = (doc: unknown) =>
		new Function(`${LANG_PILL_JS}\nreturn langPill;`)()(doc);

	it("closes on Escape and returns focus to the summary", () => {
		const s = stub(true);
		install(s.doc);
		s.fire("keydown", { key: "Escape" });
		expect(s.lp.open).toBe(false);
		expect(s.focused()).toBe(1);
	});

	it("leaves the pill open for other keys, and does nothing when it is closed", () => {
		const s = stub(true);
		install(s.doc);
		s.fire("keydown", { key: "Enter" });
		s.fire("keydown", { key: "a" });
		expect(s.lp.open).toBe(true);
		expect(s.focused()).toBe(0);
		const closed = stub(false);
		install(closed.doc);
		closed.fire("keydown", { key: "Escape" });
		expect(closed.focused()).toBe(0);
	});

	it("closes on a click outside it and stays open for a click inside", () => {
		const s = stub(true);
		install(s.doc);
		s.fire("click", { target: { id: "elsewhere" } });
		expect(s.lp.open).toBe(false);
		s.lp.open = true;
		s.fire("click", { target: s.inside });
		expect(s.lp.open).toBe(true);
	});

	it("does nothing on a page without a pill", () => {
		const s = stub(false);
		const doc = { ...s.doc, querySelector: () => null };
		expect(() => install(doc)).not.toThrow();
		expect(s.listeners.click).toBeUndefined();
	});
});
