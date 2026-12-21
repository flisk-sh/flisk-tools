import { writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "../../../..");

// Maintain service directories in this single list.
export const serviceDirectories = ["/services/app/web"];

// The workspace has one bun.lock, at the root. Bun updates read it from "/": run from a service directory, Dependabot bumped
// that package.json without the lockfile, and every `bun install --frozen-lockfile` then failed.
export const bunDirectory = "/";

export function generateDependabotConfig(): string {
	const updates = [
		`  - package-ecosystem: bun
    directory: ${bunDirectory}
    schedule:
      interval: weekly`,
		...serviceDirectories.map(
			(directory) => `  - package-ecosystem: docker
    directory: ${directory}
    schedule:
      interval: weekly`,
		),
	];

	updates.push(`  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly`);

	return `version: 2
updates:
${updates.join("\n")}
`;
}

if (import.meta.main) {
	const configPath = join(root, ".github/dependabot.yml");
	writeFileSync(configPath, generateDependabotConfig());
	console.log("Dependabot configuration generated successfully.");
}
