// Languages. English is the default and lives at the root; each translation lives under its own prefix
// (/pt-br/, /es-ar/, /zh/) and has the same pages: home, about, publish, listing/<id> and a 404. The catalog itself
// (names, one-liners, descriptions, the roadmap's checklist text) is data and stays English, and the view pages
// (Compass, Radar, Lab, ...) are English only. Every translation is machine translated, and the footer says so.
//
// To add a language: add it to LANGS, add a dictionary below that satisfies `Dict`, and add it to DICTS.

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

const en: Dict = {
	html: "en",
	tagline: SITE.tagline,
	description: SITE.description,
	faq: [...SITE.faq],
	machineNote: "",
	catalogNote: "",
	signOut: "Sign out",
	signInFull: "Sign in with GitHub",
	signInShort: "Sign in",
	signInTitle: "We only read your public GitHub login.",
	listingAs: "Listing as",
	skip: "Skip to content",
	hook: (n, a, t, s, m) =>
		`${n} listings · ${a} apps · ${t} dev tools · ${s} agent skills · ${m} with an MCP server · free, no signup to browse`,
	primary: "Primary",
	publish: "Publish",
	about: "About",
	theme: "Theme",
	switchTheme: "Switch theme",
	views: "Views",
	browse: "Browse",
	language: "Language",
	footer: (name, repo, authorUrl, author, root) =>
		`${name}: nothing stored here, no cookies. <a href="${repo}">Open source</a>, made by <a href="${authorUrl}">${author}</a>. Tools and skills come from the <a href="https://roadmap.flisk.si" rel="noopener">DevEx Roadmap</a>; wrong entry? <a href="${repo}/pulls" rel="noopener">Fix it on GitHub</a>. <a href="${root}/rate">Rate this site</a> (2 questions).`,
	kinds: {
		app: { label: "App", plural: "Apps" },
		tool: { label: "Dev tool", plural: "Dev tools" },
		skill: { label: "Agent skill", plural: "Agent skills" },
	},
	archived: "Archived",
	archivedTitle: "Archived: no longer maintained",
	maturityTitle: (ring) => `Maturity: ${ring}`,
	rings: { adopt: "Adopt", trial: "Trial", assess: "Assess", hold: "Hold" },
	starsRepoTitle: "Stars of the whole repository",
	starsTitle: "GitHub stars",
	repoWord: "repo",
	byFlisk: "by Flisk",
	sourceRepo: "Source repository",
	eyebrow: "Free · open source · no server, no database",
	h1: "Every dev tool, agent skill and app, <em>in one free store</em>",
	searchPlaceholder: "Search catalog",
	searchAria: "Search the store",
	searchBtn: "Search",
	calloutTitle: "Use this store from your AI",
	calloutNote: (href) =>
		`Claude Code. Tools: search_store, get_listing. No key needed. <a href="${href}">More</a>`,
	startAria: "Start here",
	startFind: "Find a tool",
	startFindSub: (n) => `Search ${n} dev tools by what they do`,
	startRole: "Which role fits me?",
	startRoleSub: "Type the tools you know",
	startLearn: "Learn a path",
	startLearnSub: "Seven levels, three routes",
	startCompare: "Compare tools",
	startCompareSub: "Side by side, from the data",
	typeAria: "Type",
	all: "All",
	withMcp: "With MCP",
	facetSummary: "Narrow it down: group, maturity, what it works with",
	groupAria: "Group",
	categoryAria: "Category",
	category: "Category",
	maturity: "Maturity",
	works: "Works",
	filtersAria: "Filters",
	checks: {
		offline: "Runs offline, no account",
		"one-command": "One command starts it",
		"agent-ready": "AI can drive it",
		"cross-platform": "Mac, Linux, Windows",
	},
	noneFor: (q) => `Nothing matches “${q}”.`,
	noneFilters: "Nothing matches these filters.",
	noneTips: (root, lroot, home) =>
		`<li>Try fewer or different words, like <a href="${home}?q=docker">docker</a> or <a href="${home}?q=k8s">k8s</a>.</li><li>Clear the filters and <a href="${home}">browse everything</a>.</li><li>Looking for a path or a job? See <a href="${root}/journeys">Journeys</a> and <a href="${root}/roles">Roles</a>.</li><li>Missing from the store? <a href="${lroot}/publish">Add it.</a></li>`,
	checkNote: (help) =>
		`${help} This is the roadmap's checklist answer, not a test run here: check the tool's own page before relying on it. Many tools meet it, so combine it with a search.`,
	choosing: "Choosing?",
	compareTop: (n, names) => `Compare the top ${n}: ${names}`,
	jumpTo: "Jump to",
	results: (n, q) =>
		`${n} ${n === 1 ? "result" : "results"}${q ? ` for “${q}”` : ""}`,
	sort: "Sort",
	sortBest: "Best match",
	sortOfficial: "Official first",
	sortStars: "Most starred",
	sortEasy: "Easiest to use",
	prev: "← Previous",
	next: "Next →",
	pageOf: (p, n) => `Page ${p} of ${n}`,
	openName: (name) => `Open ${name}`,
	github: "GitHub",
	installIt: "Install it",
	skillNote1:
		"A skill is a folder your AI agent reads. Put it in the agent's skills folder: for Claude Code, <code>~/.claude/skills/</code> for every project, or <code>.claude/skills/</code> for one.",
	skillNote2:
		"Most skills are one file, so use this. It writes only that file into your home folder; you can read the SKILL.md on GitHub first:",
	skillNote3:
		"Use this one instead only if the skill's folder has other files next to SKILL.md:",
	typicalInstall: "Typical install",
	typicalInstallNote:
		"The usual way on macOS or Linux (Homebrew, npm or a script). For Windows and other systems, use the steps on the tool's own page.",
	sameNameTitle: "Same name, other repositories",
	sameNameNote: (n, name) =>
		`${n} skills are called “${name}”. They are different files from different authors: compare their one-liners and sources. They also install into the same folder, so keep one, or rename the folder if you want both.`,
	wholeRepo: "(whole repo)",
	whatSkill:
		"An agent skill: a file your AI coding agent reads. Open it on GitHub, copy it into your agent's skills folder.",
	whatAppGithub:
		"A project on GitHub: open it to read how to install and run it.",
	whatToolGithub: "A developer tool: its GitHub page has the install steps.",
	whatAppSite: (host) => `A website: it opens in your browser at ${host}.`,
	whatToolSite: (host) =>
		`A developer tool: its home page is ${host}; install steps are there.`,
	mcpUse: "Use it from your AI",
	mcpNote:
		"MCP is how AI assistants like Claude plug into a tool. Run the command below once and your assistant can use it.",
	mcpRemote: (url) => `Remote server, no key: <code>${url}</code>`,
	mcpLocal: (cmd) => `Local server, runs on your machine: <code>${cmd}</code>`,
	mcpRegistry: (id) => `. In the official MCP Registry as <code>${id}</code>`,
	mcpConfig: "Or in any MCP client's config:",
	mcpTools: "Tools:",
	factType: "Type",
	factGroup: "Group",
	factCategory: "Category",
	factBy: "By",
	factStars: "GitHub stars",
	factStarsRepo: "GitHub stars (whole repo)",
	factLicense: "License",
	glance: "At a glance",
	gMaturity: "Maturity",
	gEasy: "Easy to use",
	gBig: "Big, real systems",
	gRelease: "Latest release",
	gPush: "Last push",
	gCreated: "Repository created",
	gAgo: (age) => `${age} ago`,
	gStatus: "Status",
	gArchived: "the repository is read-only and no longer maintained",
	easyBecause: "Easy to use because it:",
	bigBecause: "Fits big systems because it:",
	roadmapNote: (fetched) =>
		`The ring and these checks are the <a href="https://roadmap.flisk.si" rel="noopener">DevEx Roadmap</a>'s checklist answers, not a test run here${fetched ? `; GitHub numbers fetched ${fetched}` : ""}.`,
	evidence: "Evidence for the ring",
	compareWith: (names) => `Compare with ${names}`,
	and: "and",
	moreIn: (group) => `More in ${group}`,
	readFromCode: "Read it from code",
	year: (n) => (n === 1 ? "1 year" : `${n} years`),
	month: (n) => `${n} ${n === 1 ? "month" : "months"}`,
	pubTitle: "Add yours to the store",
	pubDesc: (name) =>
		`Sign in with GitHub and add your app, dev tool or agent skill to ${name} with one pull request. Free, open source.`,
	pubEyebrow: "Publish",
	pubH1: "Add yours to the <em>store</em>",
	pubLede:
		"Browsing the store needs no sign-in. To add a listing, sign in with GitHub, fill in the form, and GitHub opens a pull request with it. When it is merged, it is in the store.",
	pubRules: "Listing rules",
	pubRulesBody: (roadmap) =>
		`A maintainer checks every pull request for: a public address that opens; an honest one-line description of what it does; open source or free to try; no duplicate of an existing listing; and for a skill, a real GitHub repo. There is no fixed review time. Maturity rings and scores come from the <a href="${roadmap}" rel="noopener">DevEx Roadmap</a>'s checklist, so to get one, add the tool there with a source. Stars shown are GitHub's.`,
	pubFill: "What you will fill in",
	pubFillBody:
		"Type (app, dev tool or agent skill) · Name · Id (lowercase, dashes) · One line (up to 120 characters) · Description (up to 600) · Group · Category · Address (https) · GitHub repo (needed for a skill) · MCP server address or command (optional). No JavaScript? Add a file named <code>listings/&lt;your github login&gt;--&lt;id&gt;.json</code> in the repository instead, like this:",
	pubSteps:
		"<li>Sign in with GitHub (top right). We read only your public login.</li><li>Describe your app, tool or skill below.</li><li>GitHub opens a ready pull request. On GitHub press the green <b>Commit changes…</b>, then <b>Propose changes</b>, then <b>Create pull request</b>.</li><li>A check confirms the file is yours and well formed. Then it is merged.</li>",
	pubNoscript: (repo) =>
		`The form needs JavaScript. Without it, add a file named <code>listings/&lt;your github login&gt;--&lt;id&gt;.json</code> in the <a href="${repo}">repository</a>; the listings README shows the fields.`,
	pubType: "Type",
	pubOptApp: "App (a website or service)",
	pubOptTool: "Dev tool",
	pubOptSkill: "Agent skill",
	pubName: "Name",
	pubId: "Id (lowercase, dashes)",
	pubTagline: "One line, up to 120 characters",
	pubTaglinePh: "Find the broken links on a page",
	pubDescription: "Description, up to 600 characters",
	pubGroup: "Group",
	pubCategory: "Category",
	pubAddress: "Address, https",
	pubRepo: "GitHub repo, owner/name (needed for skills)",
	pubMcpUrl: "MCP server address, https (if it has one)",
	pubMcpCmd: "Or the command of a local MCP server",
	pubSubmit: "Open the pull request",
	pubNeed: "Sign in with GitHub to see the form.",
	aboutTitle: "About and FAQ",
	aboutDesc: (name, tagline) =>
		`How ${name} works, what it stores and how to call it from code or an AI assistant. ${tagline}.`,
	aboutEyebrow: "About",
	aboutQuestions: "Questions",
	aboutAi: "Use it from an AI assistant",
	notFoundTitle: "Page not found",
	notFoundH1: "Page not found",
	notFoundBody: (home) =>
		`There is no page at this address. <a href="${home}">Search the store</a>.`,
};

const ptBR: Dict = {
	html: "pt-BR",
	tagline: "Todas as ferramentas, skills de agentes e apps em uma loja grátis",
	description:
		"Uma loja gratuita e aberta de ferramentas para desenvolvedores, skills de agentes de IA e apps da Flisk. Busque o que quiser e entre com o GitHub para adicionar o seu. Sem servidor, sem banco de dados.",
	faq: [
		{
			q: "Isto é uma alternativa ao Apify?",
			a: "É uma loja no mesmo espírito: um catálogo público onde qualquer pessoa pode encontrar e publicar ferramentas. Ela lista coisas que vivem em outro lugar (um site, um repositório no GitHub, uma skill de agente) em vez de executá-las em servidores que pagamos, então hospedar não custa nada e nenhum dado é guardado.",
		},
		{
			q: "O que há na loja?",
			a: "Os apps da própria Flisk, as ferramentas para desenvolvedores e skills de agentes do DevEx Roadmap com suas estrelas do GitHub ao vivo, e itens que as pessoas adicionam com um pull request.",
		},
		{
			q: "Como adiciono a minha ferramenta?",
			a: "Entre com o GitHub na página Publicar, preencha o formulário e o GitHub abre um pull request com o seu item, em um único arquivo JSON com o nome do seu login. Quando for aprovado e mesclado, ele estará na loja.",
		},
		{
			q: "O que significa entrar com o GitHub?",
			a: "Isso informa a este site o seu login público do GitHub por uma hora, apenas nesta aba do navegador, pelo mesmo login usado no DevEx Roadmap e no Pages. Nenhum token é guardado e nada é escrito na sua conta.",
		},
		{
			q: "Existe uma API ou um servidor MCP?",
			a: "Sim: /api/tools?q=docker busca no catálogo em JSON, e /mcp é um servidor MCP com search_store e get_listing, para Claude, ChatGPT, Cursor ou Codex. Nenhum dos dois precisa de chave.",
		},
	],
	machineNote:
		"Esta página foi traduzida automaticamente. Correções de falantes nativos são bem-vindas.",
	catalogNote:
		"Os nomes e as descrições dos itens, e as páginas Compass, Radar, Lab, Journeys, Roles, Skills, Compare e Portfolio, estão em inglês.",
	signOut: "Sair",
	signInFull: "Entrar com o GitHub",
	signInShort: "Entrar",
	signInTitle: "Lemos apenas o seu login público do GitHub.",
	listingAs: "Publicando como",
	skip: "Pular para o conteúdo",
	hook: (n, a, t, s, m) =>
		`${n} itens · ${a} apps · ${t} ferramentas · ${s} skills de agentes · ${m} com servidor MCP · grátis, sem cadastro para navegar`,
	primary: "Principal",
	publish: "Publicar",
	about: "Sobre",
	theme: "Tema",
	switchTheme: "Alternar tema",
	views: "Visões",
	browse: "Explorar",
	language: "Idioma",
	footer: (name, repo, authorUrl, author, root) =>
		`${name}: nada é guardado aqui, sem cookies. <a href="${repo}">Código aberto</a>, feito pela <a href="${authorUrl}">${author}</a>. As ferramentas e skills vêm do <a href="https://roadmap.flisk.si" rel="noopener">DevEx Roadmap</a>; item errado? <a href="${repo}/pulls" rel="noopener">Corrija no GitHub</a>. <a href="${root}/rate" hreflang="en" lang="en">Rate this site</a> (em inglês, 2 perguntas).`,
	kinds: {
		app: { label: "App", plural: "Apps" },
		tool: { label: "Ferramenta de dev", plural: "Ferramentas de dev" },
		skill: { label: "Skill de agente", plural: "Skills de agentes" },
	},
	archived: "Arquivado",
	archivedTitle: "Arquivado: sem manutenção",
	maturityTitle: (ring) => `Maturidade: ${ring}`,
	rings: {
		adopt: "Adotar",
		trial: "Testar",
		assess: "Avaliar",
		hold: "Segurar",
	},
	starsRepoTitle: "Estrelas do repositório inteiro",
	starsTitle: "Estrelas no GitHub",
	repoWord: "repo",
	byFlisk: "pela Flisk",
	sourceRepo: "Repositório de origem",
	eyebrow: "Grátis · código aberto · sem servidor, sem banco de dados",
	h1: "Todas as ferramentas, skills de agentes e apps, <em>em uma loja grátis</em>",
	searchPlaceholder: "Buscar no catálogo",
	searchAria: "Buscar na loja",
	searchBtn: "Buscar",
	calloutTitle: "Use esta loja a partir da sua IA",
	calloutNote: (href) =>
		`Claude Code. Ferramentas: search_store, get_listing. Sem chave. <a href="${href}">Saiba mais</a>`,
	startAria: "Comece aqui",
	startFind: "Encontrar uma ferramenta",
	startFindSub: (n) => `Busque entre ${n} ferramentas pelo que elas fazem`,
	startRole: "Que função combina comigo?",
	startRoleSub: "Digite as ferramentas que você conhece",
	startLearn: "Aprender uma trilha",
	startLearnSub: "Sete níveis, três caminhos",
	startCompare: "Comparar ferramentas",
	startCompareSub: "Lado a lado, a partir dos dados",
	typeAria: "Tipo",
	all: "Todos",
	withMcp: "Com MCP",
	facetSummary: "Refinar: grupo, maturidade, com o que funciona",
	groupAria: "Grupo",
	categoryAria: "Categoria",
	category: "Categoria",
	maturity: "Maturidade",
	works: "Funciona",
	filtersAria: "Filtros",
	checks: {
		offline: "Funciona offline, sem conta",
		"one-command": "Um comando inicia",
		"agent-ready": "A IA consegue operar",
		"cross-platform": "Mac, Linux, Windows",
	},
	noneFor: (q) => `Nada corresponde a “${q}”.`,
	noneFilters: "Nada corresponde a estes filtros.",
	noneTips: (root, lroot, home) =>
		`<li>Tente menos palavras ou palavras diferentes, como <a href="${home}?q=docker">docker</a> ou <a href="${home}?q=k8s">k8s</a>.</li><li>Limpe os filtros e <a href="${home}">veja tudo</a>.</li><li>Procurando uma trilha ou uma função? Veja <a href="${root}/journeys" hreflang="en" lang="en">Journeys</a> e <a href="${root}/roles" hreflang="en" lang="en">Roles</a> (em inglês).</li><li>Não está na loja? <a href="${lroot}/publish">Adicione.</a></li>`,
	checkNote: (help) =>
		`${help} Esta é a resposta da lista de verificação do roadmap, não um teste feito aqui: confira a página da própria ferramenta antes de confiar. Muitas ferramentas cumprem isso, então combine com uma busca.`,
	choosing: "Escolhendo?",
	compareTop: (n, names) => `Compare os ${n} primeiros: ${names}`,
	jumpTo: "Ir para",
	results: (n, q) =>
		`${n} ${n === 1 ? "resultado" : "resultados"}${q ? ` para “${q}”` : ""}`,
	sort: "Ordenar",
	sortBest: "Melhor correspondência",
	sortOfficial: "Oficiais primeiro",
	sortStars: "Mais estrelas",
	sortEasy: "Mais fácil de usar",
	prev: "← Anterior",
	next: "Próxima →",
	pageOf: (p, n) => `Página ${p} de ${n}`,
	openName: (name) => `Abrir ${name}`,
	github: "GitHub",
	installIt: "Instalar",
	skillNote1:
		"Uma skill é uma pasta que o seu agente de IA lê. Coloque-a na pasta de skills do agente: no Claude Code, <code>~/.claude/skills/</code> para todos os projetos, ou <code>.claude/skills/</code> para um só.",
	skillNote2:
		"A maioria das skills é um arquivo só, então use este comando. Ele grava apenas esse arquivo na sua pasta pessoal; você pode ler o SKILL.md no GitHub antes:",
	skillNote3:
		"Use este só se a pasta da skill tiver outros arquivos ao lado do SKILL.md:",
	typicalInstall: "Instalação típica",
	typicalInstallNote:
		"O jeito usual no macOS ou no Linux (Homebrew, npm ou um script). Para Windows e outros sistemas, use os passos da página da própria ferramenta.",
	sameNameTitle: "Mesmo nome, outros repositórios",
	sameNameNote: (n, name) =>
		`${n} skills se chamam “${name}”. São arquivos diferentes, de autores diferentes: compare as descrições curtas e as origens. Elas também são instaladas na mesma pasta, então fique com uma só, ou renomeie a pasta se quiser as duas.`,
	wholeRepo: "(repo inteiro)",
	whatSkill:
		"Uma skill de agente: um arquivo que o seu agente de programação com IA lê. Abra no GitHub e copie para a pasta de skills do agente.",
	whatAppGithub:
		"Um projeto no GitHub: abra para ler como instalar e executar.",
	whatToolGithub:
		"Uma ferramenta para desenvolvedores: a página dela no GitHub tem os passos de instalação.",
	whatAppSite: (host) => `Um site: abre no seu navegador em ${host}.`,
	whatToolSite: (host) =>
		`Uma ferramenta para desenvolvedores: a página inicial é ${host}; os passos de instalação estão lá.`,
	mcpUse: "Use a partir da sua IA",
	mcpNote:
		"MCP é o jeito de assistentes de IA como o Claude se conectarem a uma ferramenta. Execute o comando abaixo uma vez e o seu assistente poderá usá-la.",
	mcpRemote: (url) => `Servidor remoto, sem chave: <code>${url}</code>`,
	mcpLocal: (cmd) => `Servidor local, roda na sua máquina: <code>${cmd}</code>`,
	mcpRegistry: (id) => `. No MCP Registry oficial como <code>${id}</code>`,
	mcpConfig: "Ou na configuração de qualquer cliente MCP:",
	mcpTools: "Ferramentas:",
	factType: "Tipo",
	factGroup: "Grupo",
	factCategory: "Categoria",
	factBy: "Por",
	factStars: "Estrelas no GitHub",
	factStarsRepo: "Estrelas no GitHub (repo inteiro)",
	factLicense: "Licença",
	glance: "Resumo",
	gMaturity: "Maturidade",
	gEasy: "Fácil de usar",
	gBig: "Sistemas grandes e reais",
	gRelease: "Última versão",
	gPush: "Último push",
	gCreated: "Repositório criado",
	gAgo: (age) => `há ${age}`,
	gStatus: "Status",
	gArchived: "o repositório é somente leitura e não tem mais manutenção",
	easyBecause: "Fácil de usar porque:",
	bigBecause: "Serve para sistemas grandes porque:",
	roadmapNote: (fetched) =>
		`O anel e estas verificações são as respostas da lista de verificação do <a href="https://roadmap.flisk.si" rel="noopener">DevEx Roadmap</a>, não um teste feito aqui${fetched ? `; números do GitHub obtidos em ${fetched}` : ""}.`,
	evidence: "Evidências do anel",
	compareWith: (names) => `Comparar com ${names}`,
	and: "e",
	moreIn: (group) => `Mais em ${group}`,
	readFromCode: "Leia a partir do código",
	year: (n) => (n === 1 ? "1 ano" : `${n} anos`),
	month: (n) => `${n} ${n === 1 ? "mês" : "meses"}`,
	pubTitle: "Adicione o seu à loja",
	pubDesc: (name) =>
		`Entre com o GitHub e adicione o seu app, ferramenta ou skill de agente ao ${name} com um pull request. Grátis e de código aberto.`,
	pubEyebrow: "Publicar",
	pubH1: "Adicione o seu à <em>loja</em>",
	pubLede:
		"Navegar pela loja não exige login. Para adicionar um item, entre com o GitHub, preencha o formulário e o GitHub abre um pull request com ele. Quando for mesclado, ele estará na loja.",
	pubRules: "Regras de publicação",
	pubRulesBody: (roadmap) =>
		`Uma pessoa mantenedora confere cada pull request: um endereço público que abre; uma descrição honesta, em uma linha, do que faz; código aberto ou grátis para testar; sem duplicar um item existente; e, no caso de uma skill, um repositório real no GitHub. Não há prazo fixo de revisão. Os anéis de maturidade e as notas vêm da lista de verificação do <a href="${roadmap}" rel="noopener">DevEx Roadmap</a>, então, para ter um, adicione a ferramenta lá com uma fonte. As estrelas mostradas são as do GitHub.`,
	pubFill: "O que você vai preencher",
	pubFillBody:
		"Tipo (app, ferramenta de dev ou skill de agente) · Nome · Id (minúsculas, hifens) · Uma linha (até 120 caracteres) · Descrição (até 600) · Grupo · Categoria · Endereço (https) · Repositório no GitHub (obrigatório para skill) · Endereço ou comando do servidor MCP (opcional). Sem JavaScript? Adicione, no repositório, um arquivo chamado <code>listings/&lt;seu login do github&gt;--&lt;id&gt;.json</code>, assim:",
	pubSteps:
		"<li>Entre com o GitHub (canto superior direito). Lemos apenas o seu login público.</li><li>Descreva o seu app, ferramenta ou skill abaixo.</li><li>O GitHub abre um pull request pronto. No GitHub, clique no botão verde <b>Commit changes…</b>, depois em <b>Propose changes</b> e em <b>Create pull request</b>.</li><li>Uma verificação confirma que o arquivo é seu e está bem formado. Depois ele é mesclado.</li>",
	pubNoscript: (repo) =>
		`O formulário precisa de JavaScript. Sem ele, adicione um arquivo chamado <code>listings/&lt;seu login do github&gt;--&lt;id&gt;.json</code> no <a href="${repo}">repositório</a>; o README de listings mostra os campos.`,
	pubType: "Tipo",
	pubOptApp: "App (um site ou serviço)",
	pubOptTool: "Ferramenta de dev",
	pubOptSkill: "Skill de agente",
	pubName: "Nome",
	pubId: "Id (minúsculas, hifens)",
	pubTagline: "Uma linha, até 120 caracteres",
	pubTaglinePh: "Encontre os links quebrados de uma página",
	pubDescription: "Descrição, até 600 caracteres",
	pubGroup: "Grupo",
	pubCategory: "Categoria",
	pubAddress: "Endereço, https",
	pubRepo: "Repositório no GitHub, dono/nome (obrigatório para skills)",
	pubMcpUrl: "Endereço do servidor MCP, https (se tiver)",
	pubMcpCmd: "Ou o comando de um servidor MCP local",
	pubSubmit: "Abrir o pull request",
	pubNeed: "Entre com o GitHub para ver o formulário.",
	aboutTitle: "Sobre e perguntas frequentes",
	aboutDesc: (name, tagline) =>
		`Como o ${name} funciona, o que ele guarda e como chamá-lo pelo código ou por um assistente de IA. ${tagline}.`,
	aboutEyebrow: "Sobre",
	aboutQuestions: "Perguntas",
	aboutAi: "Use a partir de um assistente de IA",
	notFoundTitle: "Página não encontrada",
	notFoundH1: "Página não encontrada",
	notFoundBody: (home) =>
		`Não há nenhuma página neste endereço. <a href="${home}">Busque na loja</a>.`,
};

const esAR: Dict = {
	html: "es-AR",
	tagline:
		"Todas las herramientas, skills de agentes y apps en una tienda gratis",
	description:
		"Una tienda gratuita y abierta de herramientas para desarrolladores, skills de agentes de IA y apps de Flisk. Buscá lo que quieras y entrá con GitHub para agregar la tuya. Sin servidor, sin base de datos.",
	faq: [
		{
			q: "¿Esto es una alternativa a Apify?",
			a: "Es una tienda con el mismo espíritu: un catálogo público donde cualquiera puede encontrar y publicar herramientas. Lista cosas que viven en otro lado (un sitio web, un repositorio de GitHub, una skill de agente) en lugar de ejecutarlas en servidores que pagamos nosotros, así que alojarla no cuesta nada y no guarda datos.",
		},
		{
			q: "¿Qué hay en la tienda?",
			a: "Las apps de la propia Flisk, las herramientas para desarrolladores y skills de agentes del DevEx Roadmap con sus estrellas de GitHub en vivo, y las publicaciones que la gente agrega con un pull request.",
		},
		{
			q: "¿Cómo agrego mi herramienta?",
			a: "Entrá con GitHub en la página Publicar, completá el formulario y GitHub abre un pull request con tu publicación, en un único archivo JSON con el nombre de tu usuario. Cuando se aprueba y se fusiona, ya está en la tienda.",
		},
		{
			q: "¿Qué permite entrar con GitHub?",
			a: "Le informa a este sitio tu usuario público de GitHub durante una hora, solo en esta pestaña del navegador, mediante el mismo acceso que usan el DevEx Roadmap y Pages. No se guarda ningún token y no se escribe nada en tu cuenta.",
		},
		{
			q: "¿Hay una API o un servidor MCP?",
			a: "Sí: /api/tools?q=docker busca en el catálogo en JSON, y /mcp es un servidor MCP con search_store y get_listing, para Claude, ChatGPT, Cursor o Codex. Ninguno de los dos necesita clave.",
		},
	],
	machineNote:
		"Esta página está traducida automáticamente. Las correcciones de hablantes nativos son bienvenidas.",
	catalogNote:
		"Los nombres y las descripciones de las publicaciones, y las páginas Compass, Radar, Lab, Journeys, Roles, Skills, Compare y Portfolio, están en inglés.",
	signOut: "Salir",
	signInFull: "Entrar con GitHub",
	signInShort: "Entrar",
	signInTitle: "Solo leemos tu usuario público de GitHub.",
	listingAs: "Publicando como",
	skip: "Saltar al contenido",
	hook: (n, a, t, s, m) =>
		`${n} publicaciones · ${a} apps · ${t} herramientas · ${s} skills de agentes · ${m} con servidor MCP · gratis, sin registro para explorar`,
	primary: "Principal",
	publish: "Publicar",
	about: "Acerca de",
	theme: "Tema",
	switchTheme: "Cambiar tema",
	views: "Vistas",
	browse: "Explorar",
	language: "Idioma",
	footer: (name, repo, authorUrl, author, root) =>
		`${name}: acá no se guarda nada, sin cookies. <a href="${repo}">Código abierto</a>, hecho por <a href="${authorUrl}">${author}</a>. Las herramientas y skills vienen del <a href="https://roadmap.flisk.si" rel="noopener">DevEx Roadmap</a>; ¿hay un dato incorrecto? <a href="${repo}/pulls" rel="noopener">Corregilo en GitHub</a>. <a href="${root}/rate" hreflang="en" lang="en">Rate this site</a> (en inglés, 2 preguntas).`,
	kinds: {
		app: { label: "App", plural: "Apps" },
		tool: { label: "Herramienta de dev", plural: "Herramientas de dev" },
		skill: { label: "Skill de agente", plural: "Skills de agentes" },
	},
	archived: "Archivado",
	archivedTitle: "Archivado: ya no tiene mantenimiento",
	maturityTitle: (ring) => `Madurez: ${ring}`,
	rings: {
		adopt: "Adoptar",
		trial: "Probar",
		assess: "Evaluar",
		hold: "Esperar",
	},
	starsRepoTitle: "Estrellas del repositorio completo",
	starsTitle: "Estrellas en GitHub",
	repoWord: "repo",
	byFlisk: "de Flisk",
	sourceRepo: "Repositorio de origen",
	eyebrow: "Gratis · código abierto · sin servidor, sin base de datos",
	h1: "Todas las herramientas, skills de agentes y apps, <em>en una tienda gratis</em>",
	searchPlaceholder: "Buscar en el catálogo",
	searchAria: "Buscar en la tienda",
	searchBtn: "Buscar",
	calloutTitle: "Usá esta tienda desde tu IA",
	calloutNote: (href) =>
		`Claude Code. Herramientas: search_store, get_listing. No hace falta clave. <a href="${href}">Más info</a>`,
	startAria: "Empezá acá",
	startFind: "Encontrá una herramienta",
	startFindSub: (n) => `Buscá entre ${n} herramientas por lo que hacen`,
	startRole: "¿Qué rol me queda bien?",
	startRoleSub: "Escribí las herramientas que conocés",
	startLearn: "Aprendé un camino",
	startLearnSub: "Siete niveles, tres rutas",
	startCompare: "Compará herramientas",
	startCompareSub: "Lado a lado, a partir de los datos",
	typeAria: "Tipo",
	all: "Todos",
	withMcp: "Con MCP",
	facetSummary: "Acotá: grupo, madurez, con qué funciona",
	groupAria: "Grupo",
	categoryAria: "Categoría",
	category: "Categoría",
	maturity: "Madurez",
	works: "Funciona",
	filtersAria: "Filtros",
	checks: {
		offline: "Funciona sin conexión, sin cuenta",
		"one-command": "Se inicia con un comando",
		"agent-ready": "La IA puede manejarla",
		"cross-platform": "Mac, Linux, Windows",
	},
	noneFor: (q) => `Nada coincide con “${q}”.`,
	noneFilters: "Nada coincide con estos filtros.",
	noneTips: (root, lroot, home) =>
		`<li>Probá con menos palabras o con otras, como <a href="${home}?q=docker">docker</a> o <a href="${home}?q=k8s">k8s</a>.</li><li>Sacá los filtros y <a href="${home}">mirá todo</a>.</li><li>¿Buscás un camino o un trabajo? Mirá <a href="${root}/journeys" hreflang="en" lang="en">Journeys</a> y <a href="${root}/roles" hreflang="en" lang="en">Roles</a> (en inglés).</li><li>¿Falta en la tienda? <a href="${lroot}/publish">Agregala.</a></li>`,
	checkNote: (help) =>
		`${help} Esta es la respuesta de la lista de verificación del roadmap, no una prueba hecha acá: revisá la página de la herramienta antes de confiar. Muchas herramientas lo cumplen, así que combinalo con una búsqueda.`,
	choosing: "¿Elegís?",
	compareTop: (n, names) => `Compará los primeros ${n}: ${names}`,
	jumpTo: "Ir a",
	results: (n, q) =>
		`${n} ${n === 1 ? "resultado" : "resultados"}${q ? ` para “${q}”` : ""}`,
	sort: "Ordenar",
	sortBest: "Mejor coincidencia",
	sortOfficial: "Oficiales primero",
	sortStars: "Más estrellas",
	sortEasy: "Más fácil de usar",
	prev: "← Anterior",
	next: "Siguiente →",
	pageOf: (p, n) => `Página ${p} de ${n}`,
	openName: (name) => `Abrir ${name}`,
	github: "GitHub",
	installIt: "Instalar",
	skillNote1:
		"Una skill es una carpeta que lee tu agente de IA. Ponela en la carpeta de skills del agente: en Claude Code, <code>~/.claude/skills/</code> para todos los proyectos, o <code>.claude/skills/</code> para uno solo.",
	skillNote2:
		"La mayoría de las skills son un solo archivo, así que usá este comando. Escribe solo ese archivo en tu carpeta personal; podés leer el SKILL.md en GitHub antes:",
	skillNote3:
		"Usá este otro solo si la carpeta de la skill tiene más archivos junto al SKILL.md:",
	typicalInstall: "Instalación típica",
	typicalInstallNote:
		"La forma habitual en macOS o Linux (Homebrew, npm o un script). Para Windows y otros sistemas, seguí los pasos de la página de la herramienta.",
	sameNameTitle: "Mismo nombre, otros repositorios",
	sameNameNote: (n, name) =>
		`${n} skills se llaman “${name}”. Son archivos distintos, de autores distintos: compará las descripciones cortas y los orígenes. Además se instalan en la misma carpeta, así que quedate con una, o renombrá la carpeta si querés las dos.`,
	wholeRepo: "(repo completo)",
	whatSkill:
		"Una skill de agente: un archivo que lee tu agente de programación con IA. Abrilo en GitHub y copialo en la carpeta de skills de tu agente.",
	whatAppGithub:
		"Un proyecto en GitHub: abrilo para leer cómo instalarlo y ejecutarlo.",
	whatToolGithub:
		"Una herramienta para desarrolladores: su página de GitHub tiene los pasos de instalación.",
	whatAppSite: (host) => `Un sitio web: se abre en tu navegador en ${host}.`,
	whatToolSite: (host) =>
		`Una herramienta para desarrolladores: su página principal es ${host}; ahí están los pasos de instalación.`,
	mcpUse: "Usala desde tu IA",
	mcpNote:
		"MCP es la forma en que los asistentes de IA como Claude se conectan a una herramienta. Ejecutá el comando de abajo una vez y tu asistente podrá usarla.",
	mcpRemote: (url) => `Servidor remoto, sin clave: <code>${url}</code>`,
	mcpLocal: (cmd) => `Servidor local, corre en tu máquina: <code>${cmd}</code>`,
	mcpRegistry: (id) => `. En el MCP Registry oficial como <code>${id}</code>`,
	mcpConfig: "O en la configuración de cualquier cliente MCP:",
	mcpTools: "Herramientas:",
	factType: "Tipo",
	factGroup: "Grupo",
	factCategory: "Categoría",
	factBy: "Por",
	factStars: "Estrellas en GitHub",
	factStarsRepo: "Estrellas en GitHub (repo completo)",
	factLicense: "Licencia",
	glance: "De un vistazo",
	gMaturity: "Madurez",
	gEasy: "Fácil de usar",
	gBig: "Sistemas grandes y reales",
	gRelease: "Última versión",
	gPush: "Último push",
	gCreated: "Repositorio creado",
	gAgo: (age) => `hace ${age}`,
	gStatus: "Estado",
	gArchived: "el repositorio es de solo lectura y ya no tiene mantenimiento",
	easyBecause: "Es fácil de usar porque:",
	bigBecause: "Sirve para sistemas grandes porque:",
	roadmapNote: (fetched) =>
		`El anillo y estas verificaciones son las respuestas de la lista de verificación del <a href="https://roadmap.flisk.si" rel="noopener">DevEx Roadmap</a>, no una prueba hecha acá${fetched ? `; números de GitHub obtenidos el ${fetched}` : ""}.`,
	evidence: "Evidencia del anillo",
	compareWith: (names) => `Comparar con ${names}`,
	and: "y",
	moreIn: (group) => `Más en ${group}`,
	readFromCode: "Leelo desde el código",
	year: (n) => (n === 1 ? "1 año" : `${n} años`),
	month: (n) => `${n} ${n === 1 ? "mes" : "meses"}`,
	pubTitle: "Agregá la tuya a la tienda",
	pubDesc: (name) =>
		`Entrá con GitHub y agregá tu app, herramienta o skill de agente a ${name} con un pull request. Gratis y de código abierto.`,
	pubEyebrow: "Publicar",
	pubH1: "Agregá la tuya a la <em>tienda</em>",
	pubLede:
		"Explorar la tienda no requiere iniciar sesión. Para agregar una publicación, entrá con GitHub, completá el formulario y GitHub abre un pull request con ella. Cuando se fusiona, ya está en la tienda.",
	pubRules: "Reglas de publicación",
	pubRulesBody: (roadmap) =>
		`Un mantenedor revisa cada pull request: una dirección pública que abra; una descripción honesta, en una línea, de lo que hace; código abierto o gratis para probar; que no duplique una publicación existente; y, si es una skill, un repositorio real de GitHub. No hay un plazo fijo de revisión. Los anillos de madurez y los puntajes salen de la lista de verificación del <a href="${roadmap}" rel="noopener">DevEx Roadmap</a>, así que, para tener uno, agregá la herramienta ahí con una fuente. Las estrellas que se muestran son las de GitHub.`,
	pubFill: "Qué vas a completar",
	pubFillBody:
		"Tipo (app, herramienta de dev o skill de agente) · Nombre · Id (minúsculas, guiones) · Una línea (hasta 120 caracteres) · Descripción (hasta 600) · Grupo · Categoría · Dirección (https) · Repo de GitHub (obligatorio para una skill) · Dirección o comando del servidor MCP (opcional). ¿Sin JavaScript? Agregá en el repositorio un archivo llamado <code>listings/&lt;tu usuario de github&gt;--&lt;id&gt;.json</code>, así:",
	pubSteps:
		"<li>Entrá con GitHub (arriba a la derecha). Solo leemos tu usuario público.</li><li>Describí tu app, herramienta o skill acá abajo.</li><li>GitHub abre un pull request listo. En GitHub, hacé clic en el botón verde <b>Commit changes…</b>, después en <b>Propose changes</b> y en <b>Create pull request</b>.</li><li>Una verificación confirma que el archivo es tuyo y está bien formado. Después se fusiona.</li>",
	pubNoscript: (repo) =>
		`El formulario necesita JavaScript. Sin él, agregá un archivo llamado <code>listings/&lt;tu usuario de github&gt;--&lt;id&gt;.json</code> en el <a href="${repo}">repositorio</a>; el README de listings muestra los campos.`,
	pubType: "Tipo",
	pubOptApp: "App (un sitio web o servicio)",
	pubOptTool: "Herramienta de dev",
	pubOptSkill: "Skill de agente",
	pubName: "Nombre",
	pubId: "Id (minúsculas, guiones)",
	pubTagline: "Una línea, hasta 120 caracteres",
	pubTaglinePh: "Encontrá los links rotos de una página",
	pubDescription: "Descripción, hasta 600 caracteres",
	pubGroup: "Grupo",
	pubCategory: "Categoría",
	pubAddress: "Dirección, https",
	pubRepo: "Repo de GitHub, dueño/nombre (obligatorio para skills)",
	pubMcpUrl: "Dirección del servidor MCP, https (si tiene)",
	pubMcpCmd: "O el comando de un servidor MCP local",
	pubSubmit: "Abrir el pull request",
	pubNeed: "Entrá con GitHub para ver el formulario.",
	aboutTitle: "Acerca de y preguntas frecuentes",
	aboutDesc: (name, tagline) =>
		`Cómo funciona ${name}, qué guarda y cómo llamarlo desde código o desde un asistente de IA. ${tagline}.`,
	aboutEyebrow: "Acerca de",
	aboutQuestions: "Preguntas",
	aboutAi: "Usalo desde un asistente de IA",
	notFoundTitle: "Página no encontrada",
	notFoundH1: "Página no encontrada",
	notFoundBody: (home) =>
		`No hay ninguna página en esta dirección. <a href="${home}">Buscá en la tienda</a>.`,
};

const zh: Dict = {
	html: "zh-Hans",
	tagline: "所有开发者工具、智能体技能和应用,尽在一个免费商店",
	description:
		"免费开放的商店,汇集开发者工具、AI 智能体技能和 Flisk 应用。随意搜索,用 GitHub 登录即可添加你自己的作品。无需服务器,无需数据库。",
	faq: [
		{
			q: "这是 Apify 的替代品吗?",
			a: "它是同一类的商店:一个公开目录,任何人都可以在这里发现和发布工具。它只列出托管在别处的东西(网站、GitHub 仓库、智能体技能),而不是在我们付费的服务器上运行,因此托管零成本,也不保存任何数据。",
		},
		{
			q: "商店里有什么?",
			a: "Flisk 自己的应用、DevEx Roadmap 中的开发者工具和智能体技能(附实时 GitHub 星标数),以及大家通过 pull request 添加的条目。",
		},
		{
			q: "如何添加我的工具?",
			a: "在“发布”页面用 GitHub 登录,填写表单,GitHub 会为你的条目打开一个 pull request,内容是一个以你的登录名命名的 JSON 文件。审核并合并后,它就会出现在商店里。",
		},
		{
			q: "用 GitHub 登录意味着什么?",
			a: "它会通过 DevEx Roadmap 和 Pages 使用的同一登录方式,让本站在一小时内、仅在当前浏览器标签页中得知你的公开 GitHub 登录名。不会保存任何令牌,也不会向你的账号写入任何内容。",
		},
		{
			q: "有 API 或 MCP 服务器吗?",
			a: "有:/api/tools?q=docker 以 JSON 形式搜索目录,/mcp 是提供 search_store 和 get_listing 的 MCP 服务器,可用于 Claude、ChatGPT、Cursor 或 Codex。两者都不需要密钥。",
		},
	],
	machineNote: "本页为机器翻译。欢迎母语者指正。",
	catalogNote:
		"条目的名称和描述,以及 Compass、Radar、Lab、Journeys、Roles、Skills、Compare 和 Portfolio 页面均为英文。",
	signOut: "退出",
	signInFull: "使用 GitHub 登录",
	signInShort: "登录",
	signInTitle: "我们只读取你的公开 GitHub 登录名。",
	listingAs: "发布身份",
	skip: "跳到内容",
	hook: (n, a, t, s, m) =>
		`${n} 个条目 · ${a} 个应用 · ${t} 个开发者工具 · ${s} 个智能体技能 · ${m} 个带 MCP 服务器 · 免费,浏览无需注册`,
	primary: "主导航",
	publish: "发布",
	about: "关于",
	theme: "主题",
	switchTheme: "切换主题",
	views: "视图",
	browse: "浏览",
	language: "语言",
	footer: (name, repo, authorUrl, author, root) =>
		`${name}:此处不保存任何数据,没有 Cookie。<a href="${repo}">开源</a>,由 <a href="${authorUrl}">${author}</a> 制作。工具和技能来自 <a href="https://roadmap.flisk.si" rel="noopener">DevEx Roadmap</a>;条目有误?<a href="${repo}/pulls" rel="noopener">在 GitHub 上修正</a>。<a href="${root}/rate" hreflang="en" lang="en">Rate this site</a>(英文,2 个问题)。`,
	kinds: {
		app: { label: "应用", plural: "应用" },
		tool: { label: "开发者工具", plural: "开发者工具" },
		skill: { label: "智能体技能", plural: "智能体技能" },
	},
	archived: "已归档",
	archivedTitle: "已归档:不再维护",
	maturityTitle: (ring) => `成熟度:${ring}`,
	rings: {
		adopt: "采用",
		trial: "试用",
		assess: "评估",
		hold: "暂缓",
	},
	starsRepoTitle: "整个仓库的星标数",
	starsTitle: "GitHub 星标",
	repoWord: "仓库",
	byFlisk: "Flisk 出品",
	sourceRepo: "源码仓库",
	eyebrow: "免费 · 开源 · 无服务器,无数据库",
	h1: "所有开发者工具、智能体技能和应用,<em>尽在一个免费商店</em>",
	searchPlaceholder: "搜索目录",
	searchAria: "搜索商店",
	searchBtn: "搜索",
	calloutTitle: "在你的 AI 中使用这个商店",
	calloutNote: (href) =>
		`Claude Code。工具:search_store、get_listing。无需密钥。<a href="${href}">了解更多</a>`,
	startAria: "从这里开始",
	startFind: "找工具",
	startFindSub: (n) => `按用途搜索 ${n} 个开发者工具`,
	startRole: "哪个角色适合我?",
	startRoleSub: "输入你会的工具",
	startLearn: "学习路径",
	startLearnSub: "七个等级,三条路线",
	startCompare: "对比工具",
	startCompareSub: "基于数据,并排比较",
	typeAria: "类型",
	all: "全部",
	withMcp: "带 MCP",
	facetSummary: "缩小范围:分组、成熟度、适用环境",
	groupAria: "分组",
	categoryAria: "分类",
	category: "分类",
	maturity: "成熟度",
	works: "适用",
	filtersAria: "筛选",
	checks: {
		offline: "可离线运行,无需账号",
		"one-command": "一条命令即可启动",
		"agent-ready": "AI 可以操作",
		"cross-platform": "Mac、Linux、Windows",
	},
	noneFor: (q) => `没有与“${q}”匹配的内容。`,
	noneFilters: "没有符合这些筛选条件的内容。",
	noneTips: (root, lroot, home) =>
		`<li>试试更少或不同的关键词,例如 <a href="${home}?q=docker">docker</a> 或 <a href="${home}?q=k8s">k8s</a>。</li><li>清除筛选条件,<a href="${home}">浏览全部</a>。</li><li>想找学习路径或职位?看看 <a href="${root}/journeys" hreflang="en" lang="en">Journeys</a> 和 <a href="${root}/roles" hreflang="en" lang="en">Roles</a>(英文)。</li><li>商店里没有?<a href="${lroot}/publish">添加它。</a></li>`,
	checkNote: (help) =>
		`${help} 这是 roadmap 检查清单的回答,并非在此处实际测试的结果:使用前请查看该工具自己的页面。许多工具都满足这一点,所以请结合搜索使用。`,
	choosing: "还在挑选?",
	compareTop: (n, names) => `对比前 ${n} 个:${names}`,
	jumpTo: "跳转到",
	results: (n, q) => `${n} 个结果${q ? `,关键词“${q}”` : ""}`,
	sort: "排序",
	sortBest: "最佳匹配",
	sortOfficial: "官方优先",
	sortStars: "星标最多",
	sortEasy: "最易上手",
	prev: "← 上一页",
	next: "下一页 →",
	pageOf: (p, n) => `第 ${p} 页,共 ${n} 页`,
	openName: (name) => `打开 ${name}`,
	github: "GitHub",
	installIt: "安装",
	skillNote1:
		"技能是 AI 智能体读取的文件夹。把它放进智能体的技能文件夹:在 Claude Code 中,对所有项目生效用 <code>~/.claude/skills/</code>,只对单个项目生效用 <code>.claude/skills/</code>。",
	skillNote2:
		"大多数技能只有一个文件,所以用这条命令。它只会把该文件写入你的主目录;你可以先在 GitHub 上阅读 SKILL.md:",
	skillNote3: "只有当技能文件夹里除了 SKILL.md 还有其他文件时,才改用这一条:",
	typicalInstall: "常见安装方式",
	typicalInstallNote:
		"在 macOS 或 Linux 上的常规方式(Homebrew、npm 或脚本)。Windows 和其他系统请按该工具自己页面上的步骤操作。",
	sameNameTitle: "同名,不同仓库",
	sameNameNote: (n, name) =>
		`有 ${n} 个技能都叫“${name}”。它们是不同作者的不同文件:请对比它们的简介和来源。它们还会安装到同一个文件夹,所以只保留一个,或者想两个都要就重命名文件夹。`,
	wholeRepo: "(整个仓库)",
	whatSkill:
		"智能体技能:AI 编程智能体读取的文件。在 GitHub 上打开它,复制到智能体的技能文件夹。",
	whatAppGithub: "GitHub 上的项目:打开它,阅读安装和运行方法。",
	whatToolGithub: "一个开发者工具:它的 GitHub 页面有安装步骤。",
	whatAppSite: (host) => `一个网站:在浏览器中打开 ${host}。`,
	whatToolSite: (host) => `一个开发者工具:主页是 ${host},安装步骤就在那里。`,
	mcpUse: "在你的 AI 中使用",
	mcpNote:
		"MCP 是 Claude 等 AI 助手接入工具的方式。运行一次下面的命令,你的助手就能使用它。",
	mcpRemote: (url) => `远程服务器,无需密钥:<code>${url}</code>`,
	mcpLocal: (cmd) => `本地服务器,在你的机器上运行:<code>${cmd}</code>`,
	mcpRegistry: (id) => `。在官方 MCP Registry 中的名称为 <code>${id}</code>`,
	mcpConfig: "或写入任意 MCP 客户端的配置:",
	mcpTools: "工具:",
	factType: "类型",
	factGroup: "分组",
	factCategory: "分类",
	factBy: "作者",
	factStars: "GitHub 星标",
	factStarsRepo: "GitHub 星标(整个仓库)",
	factLicense: "许可证",
	glance: "概览",
	gMaturity: "成熟度",
	gEasy: "易于使用",
	gBig: "适合大型真实系统",
	gRelease: "最新版本",
	gPush: "最近推送",
	gCreated: "仓库创建时间",
	gAgo: (age) => `${age}前`,
	gStatus: "状态",
	gArchived: "该仓库为只读,不再维护",
	easyBecause: "易于使用,因为它:",
	bigBecause: "适合大型系统,因为它:",
	roadmapNote: (fetched) =>
		`成熟度环和这些检查项是 <a href="https://roadmap.flisk.si" rel="noopener">DevEx Roadmap</a> 检查清单的回答,并非在此处实际测试的结果${fetched ? `;GitHub 数据获取于 ${fetched}` : ""}。`,
	evidence: "成熟度环的依据",
	compareWith: (names) => `与 ${names} 对比`,
	and: "和",
	moreIn: (group) => `${group} 中的更多内容`,
	readFromCode: "通过代码读取",
	year: (n) => `${n} 年`,
	month: (n) => `${n} 个月`,
	pubTitle: "把你的作品添加到商店",
	pubDesc: (name) =>
		`用 GitHub 登录,通过一个 pull request 把你的应用、开发者工具或智能体技能添加到 ${name}。免费,开源。`,
	pubEyebrow: "发布",
	pubH1: "把你的作品添加到<em>商店</em>",
	pubLede:
		"浏览商店无需登录。要添加条目,请用 GitHub 登录并填写表单,GitHub 会为它打开一个 pull request。合并后,它就会出现在商店里。",
	pubRules: "收录规则",
	pubRulesBody: (roadmap) =>
		`维护者会检查每个 pull request:公开且可打开的地址;对其功能诚实的一句话描述;开源或可免费试用;不与现有条目重复;如果是技能,需要一个真实的 GitHub 仓库。没有固定的审核时间。成熟度环和评分来自 <a href="${roadmap}" rel="noopener">DevEx Roadmap</a> 的检查清单,因此想获得它们,请在那里添加该工具并附上来源。显示的星标数来自 GitHub。`,
	pubFill: "你需要填写的内容",
	pubFillBody:
		"类型(应用、开发者工具或智能体技能)· 名称 · Id(小写,用连字符)· 一句话(最多 120 个字符)· 描述(最多 600)· 分组 · 分类 · 地址(https)· GitHub 仓库(技能必填)· MCP 服务器地址或命令(可选)。没有 JavaScript?请改为在仓库中添加一个名为 <code>listings/&lt;你的 github 登录名&gt;--&lt;id&gt;.json</code> 的文件,如下所示:",
	pubSteps:
		"<li>用 GitHub 登录(右上角)。我们只读取你的公开登录名。</li><li>在下方描述你的应用、工具或技能。</li><li>GitHub 会打开一个现成的 pull request。在 GitHub 上点击绿色的 <b>Commit changes…</b>,然后点 <b>Propose changes</b>,再点 <b>Create pull request</b>。</li><li>检查会确认文件属于你且格式正确,然后合并。</li>",
	pubNoscript: (repo) =>
		`表单需要 JavaScript。没有它的话,请在<a href="${repo}">仓库</a>中添加一个名为 <code>listings/&lt;你的 github 登录名&gt;--&lt;id&gt;.json</code> 的文件;listings 的 README 列出了各字段。`,
	pubType: "类型",
	pubOptApp: "应用(网站或服务)",
	pubOptTool: "开发者工具",
	pubOptSkill: "智能体技能",
	pubName: "名称",
	pubId: "Id(小写,用连字符)",
	pubTagline: "一句话,最多 120 个字符",
	pubTaglinePh: "找出页面上的失效链接",
	pubDescription: "描述,最多 600 个字符",
	pubGroup: "分组",
	pubCategory: "分类",
	pubAddress: "地址,https",
	pubRepo: "GitHub 仓库,所有者/名称(技能必填)",
	pubMcpUrl: "MCP 服务器地址,https(如果有)",
	pubMcpCmd: "或本地 MCP 服务器的命令",
	pubSubmit: "打开 pull request",
	pubNeed: "请用 GitHub 登录以查看表单。",
	aboutTitle: "关于与常见问题",
	aboutDesc: (name, tagline) =>
		`${name} 如何运作、保存什么,以及如何通过代码或 AI 助手调用它。${tagline}。`,
	aboutEyebrow: "关于",
	aboutQuestions: "问题",
	aboutAi: "在 AI 助手中使用",
	notFoundTitle: "页面未找到",
	notFoundH1: "页面未找到",
	notFoundBody: (home) => `此地址没有页面。<a href="${home}">搜索商店</a>。`,
};

const DICTS: Record<Lang, Dict> = {
	en,
	"pt-BR": ptBR,
	"es-AR": esAR,
	zh,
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
