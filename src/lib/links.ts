import { about } from "../data/about";
import { projects } from "../data/experience";

export type Segment = string | { text: string; href: string };

// Only the site's own profile and project repo links become clickable.
// Answers come from a model, so any other URL stays plain text rather than a
// link someone could talk the narrator into producing.
const ALLOWED = [
  ...Object.values(about.bio.links),
  ...projects.flatMap((project) => project.githubUrl ?? []),
];

const normalize = (url: string) =>
  url
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");

const normalizeForDisplay = (url: string) =>
  url
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");

const allowed = new Map(ALLOWED.map((href) => [normalize(href), href]));

// Bare or full URLs, e.g. "linkedin.com/in/x" or "https://github.com/x"
const URL_PATTERN =
  /(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com|github\.com)\/[^\s,;)]*/gi;

// Splits text into plain strings and allowlisted links
export function splitLinks(text: string): Segment[] {
  const segments: Segment[] = [];
  let last = 0;
  for (const match of text.matchAll(URL_PATTERN)) {
    // Sentence punctuation right after a URL isn't part of it
    const raw = match[0].replace(/[.!?]+$/, "");
    const href = allowed.get(normalize(raw));
    if (!href) continue;
    const start = match.index;
    if (start > last) segments.push(text.slice(last, start));
    // Shown without "https://www." or a trailing slash; the link stays complete
    segments.push({ text: normalizeForDisplay(raw), href });
    last = start + raw.length;
  }
  if (last < text.length) segments.push(text.slice(last));
  return segments;
}
