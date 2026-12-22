/** The addresses the filter buttons of a page submit to, read from their forms (src/pages.ts, filterStep). */
export const buttonTargets = (page: string): string[] =>
	[
		...page.matchAll(
			/<form class="step" action="([^"]*)" method="get">(.*?)<button/g,
		),
	].map(([, action, fields]) => {
		const p = new URLSearchParams();
		for (const f of (fields ?? "").matchAll(/name="([^"]*)" value="([^"]*)"/g))
			p.append(f[1] ?? "", (f[2] ?? "").replaceAll("&amp;", "&"));
		return `${action}?${p}`;
	});
