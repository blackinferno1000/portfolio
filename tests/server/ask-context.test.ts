import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The system prompt is sent to the Anthropic API and can be echoed back to any
// visitor, so it must be built only from the static portfolio data. Guard that
// structure: if this fails, check the new import can't carry secrets.
const PURE_HELPER = "src/lib/years.ts";
const imports = (file: string) =>
  [...readFileSync(file, "utf8").matchAll(/from\s+["']([^"']+)["']/g)].map(
    (m) => m[1],
  );

describe("ask context", () => {
  it("is built only from src/data, which never reads the environment", () => {
    expect(imports("src/server/ask-context.ts")).toEqual([
      "../data/about",
      "../data/experience",
      "../lib/years",
    ]);
    // Data files may use the date helper, which itself imports nothing
    expect(imports(PURE_HELPER)).toEqual([]);
    const files = [
      ...readdirSync("src/data").map((file) => `src/data/${file}`),
      PURE_HELPER,
    ];
    for (const path of files) {
      if (path !== PURE_HELPER) {
        expect(
          imports(path).filter((i) => i !== "../lib/years"),
          path,
        ).toEqual([]);
      }
      expect(readFileSync(path, "utf8"), path).not.toMatch(
        /process\.env|import\.meta\.env/,
      );
    }
  });
});
