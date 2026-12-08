import type { ReactNode } from "react";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Wrapper } from "../components/wrapper";
import appCss from "../styles/app.css?url";

const TITLE = "Sean Lightfoot — Software Engineer (Full Stack & AI)";
const DESCRIPTION =
  "Portfolio of Sean Lightfoot, a software engineer building full-stack products and LLM features with TypeScript, React, Postgres and the Claude API.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      // Link previews (LinkedIn, Slack, etc.). TODO: add an og:image
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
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
