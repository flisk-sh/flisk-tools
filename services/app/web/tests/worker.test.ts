// 1. Import from Bun's built-in test runner instead of vitest
import { describe, expect, it } from "bun:test";

// 2. Point the import to the src/ folder where your code likely lives
import worker from "../src/worker";

describe("HTTPS Redirect", () => {
	it("redirects http:// requests to https:// with 301 and keeps path and query", async () => {
		const request = new Request("http://tools.flisk.si/api/tool?user=123");
		// Use empty objects cast to unknown, then to the expected type to bypass the linter warning safely
		const response = await worker.fetch(
			request,
			{} as unknown as Record<string, string>,
			{ waitUntil: () => {} },
		);

		expect(response.status).toBe(301);
		expect(response.headers.get("Location")).toBe(
			"https://tools.flisk.si/api/tool?user=123",
		);
	});

	it("leaves https:// requests unchanged", async () => {
		const request = new Request("https://tools.flisk.si/api/tool?user=123");
		const response = await worker.fetch(
			request,
			{} as unknown as Record<string, string>,
			{ waitUntil: () => {} },
		);

		expect(response.status).not.toBe(301);
	});
});
