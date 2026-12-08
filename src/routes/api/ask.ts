import { createFileRoute } from "@tanstack/react-router";
import { handleAsk } from "../../server/ask";

// Server-only route: POST { question } → streamed plain-text answer
export const Route = createFileRoute("/api/ask")({
  server: {
    handlers: {
      POST: ({ request }) => handleAsk(request),
    },
  },
});
