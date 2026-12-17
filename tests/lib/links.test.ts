import { describe, expect, it } from "vitest";
import { splitLinks } from "../../src/lib/links";
import { about } from "../../src/data/about";

const { linkedin, github } = about.bio.links;

describe("splitLinks", () => {
  it("links the profile URLs in any common spelling", () => {
    expect(splitLinks("Reach him at linkedin.com/in/seanlightfoot.")).toEqual([
      "Reach him at ",
      { text: "linkedin.com/in/seanlightfoot", href: linkedin },
      ".",
    ]);
    expect(splitLinks(`Code: ${github}`)).toEqual([
      "Code: ",
      { text: github, href: github },
    ]);
  });

  it("leaves other URLs as plain text", () => {
    const text = "See linkedin.com/in/someone-else or github.com/evil/repo";
    expect(splitLinks(text)).toEqual([text]);
  });
});
