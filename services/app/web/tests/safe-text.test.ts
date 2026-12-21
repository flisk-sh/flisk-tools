import { describe, expect, it } from "bun:test";
import { HOST_CHARS, only, PATH_CHARS, URL_CHARS } from "../src/safe-text";

describe("only", () => {
	it("keeps text made of the alphabet", () => {
		expect(only("tools.example:8443", HOST_CHARS)).toBe("tools.example:8443");
		expect(only("/about/x?a=b%20c", URL_CHARS)).toBe("/about/x?a=b%20c");
	});
	it("drops what the alphabet does not have", () => {
		expect(only("evil.example/@x<script>", HOST_CHARS)).toBe(
			"evil.examplexscript",
		);
		expect(only("../a\\b", PATH_CHARS)).toBe("../ab");
	});
});
