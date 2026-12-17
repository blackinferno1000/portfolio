import type { ReactNode } from "react";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Wrapper } from "../components/wrapper";
import appCss from "../styles/app.css?url";

const SITE_URL = "https://www.seanlightfoot.com";
const TITLE = "Sean Lightfoot — Software Engineer (Full Stack & AI)";
const DESCRIPTION =
  "Portfolio of Sean Lightfoot, a software engineer building full-stack products and LLM features with TypeScript, React, Postgres and the Claude API.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        // Android: shrink the page for the keyboard so the sticky dialogue
        // box sits above it instead of behind it (iOS ignores this)
        content:
          "width=device-width, initial-scale=1, interactive-widget=resizes-content",
      },
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "author", content: "Sean Lightfoot" },
      // Link previews (LinkedIn, Slack, etc.). Crawlers need an absolute URL.
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE_URL}/og.png` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: "Sean Lightfoot's portfolio, styled like a JRPG status menu",
      },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <Wrapper>{children}</Wrapper>
        <Scripts />
      </body>
    </html>
  );
}
