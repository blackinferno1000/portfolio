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
    <StatusWindow title={title} className="mx-auto w-full max-w-md">
      <p>{children}</p>
      <Link to="/" className="self-start font-semibold underline">
        Back to About
      </Link>
    </StatusWindow>
  );
}
