import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { MessageWindow } from "./components/message-window";

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    // Defaults apply to every route, including notFound() thrown by loaders
    defaultNotFoundComponent: () => (
      <MessageWindow title="Not found">That page doesn't exist.</MessageWindow>
    ),
    defaultErrorComponent: () => (
      <MessageWindow title="Error">Something went wrong.</MessageWindow>
    ),
  });
}
