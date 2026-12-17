import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SYSTEM_PROMPT } from "../../src/server/ask-context";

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

  it("gives the model computed year estimates for skills with a start year", () => {
    const json =
      SYSTEM_PROMPT.split("<portfolio_data>")[1]!.split(
        "</portfolio_data>",
      )[0]!;
    const skills = JSON.parse(json).profile.skills as Array<{
      category: string;
      approxYears?: number;
      approxYearsBySkill?: Record<string, number>;
    }>;
    const group = (name: string) => skills.find((s) => s.category === name)!;

    expect(group("Frontend").approxYears).toBeGreaterThan(0);
    expect(group("Backend & Data").approxYears).toBeGreaterThan(0);
    expect(Object.keys(group("Languages").approxYearsBySkill!).sort()).toEqual(
      [
        "C++",
        "CSS",
        "HTML",
        "JavaScript",
        "Python",
        "SQL",
        "TypeScript",
      ].sort(),
    );
  });
});
