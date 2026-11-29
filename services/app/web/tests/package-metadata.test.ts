import { expect, test } from "bun:test";
import packageJson from "../../../../package.json";

test("package.json has required metadata fields", () => {
  // Assert engines.node is set
  expect(packageJson.engines).toBeDefined();
  expect(packageJson.engines.node).toBe(">=20");

  // Assert description and repository exist
  expect(packageJson.description).toBeDefined();
  expect(typeof packageJson.description).toBe("string");
  
  expect(packageJson.repository).toBeDefined();
    expect(packageJson.repository.url).toBe(
    "git+https://github.com/flisk-sh/flisk-tools.git",
  );
});