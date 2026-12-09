import { Link } from "@tanstack/react-router";
import { StatusWindow } from "./status-window";

// Used for the not-found and error screens
export function MessageWindow({
  title,
  children,
}: {
  title: string;
  children: string;
}) {
  return (
    <StatusWindow className="mx-auto w-full max-w-md">
      {/* The page's only heading, so it's an h1 styled like a window title */}
      <h1 className="window-title">{title}</h1>
      <p>{children}</p>
      <Link to="/" className="self-start font-semibold underline">
        Back to About
      </Link>
    </StatusWindow>
  );
}
