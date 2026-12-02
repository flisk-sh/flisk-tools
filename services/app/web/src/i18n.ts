// Languages. English is the default and lives at the root; each translation lives under its own prefix
// (/pt-br/, /es-ar/) and has the same pages: home, about, publish, listing/<id> and a 404. The catalog itself
// (names, one-liners, descriptions, the roadmap's checklist text) is data and stays English, and the view pages
// (Compass, Radar, Lab, ...) are English only. Every translation is machine translated, and the footer says so.
//
// To add a language: add it to LANGS, add a dictionary below that satisfies `Dict`, and add it to DICTS.

import { SITE } from "./site";

export type Lang = "en" | "pt-BR" | "es-AR";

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

const DICTS: Record<Lang, Dict> = { en, "pt-BR": ptBR, "es-AR": esAR };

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
