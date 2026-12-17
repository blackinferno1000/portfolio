import { describe, expect, it } from "vitest";
import { splitLinks } from "../../src/lib/links";
import { about } from "../../src/data/about";
import { projects } from "../../src/data/experience";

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
      { text: "github.com/blackinferno1000", href: github },
    ]);
    // Full URLs display without the scheme, "www." or trailing slash
    expect(splitLinks(`Connect: ${linkedin}.`)).toEqual([
      "Connect: ",
      { text: "linkedin.com/in/seanlightfoot", href: linkedin },
      ".",
    ]);
  });

  it("links project repos, kept separate from the profile link", () => {
    const repo = projects.find((p) => p.githubUrl)!.githubUrl!;
    const bare = repo.replace("https://", "");
    expect(splitLinks(`Repo: ${bare}, profile: ${github}`)).toEqual([
      "Repo: ",
      { text: bare, href: repo },
      ", profile: ",
      { text: "github.com/blackinferno1000", href: github },
    ]);
  });

  it("leaves other URLs as plain text", () => {
    const text = "See linkedin.com/in/someone-else or github.com/evil/repo";
    expect(splitLinks(text)).toEqual([text]);
  });
});
