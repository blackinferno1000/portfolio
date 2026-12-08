import type { ReactNode } from "react";

// JRPG-style menu window. Styles live in app.css (`window`, `window-title`).
export function StatusWindow({
  title,
  className = "",
  children,
}: {
  title?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section
      className={`window flex flex-col gap-3 rounded-md p-4 ${className}`}
    >
      {title && <h2 className="window-title">{title}</h2>}
      {children}
    </section>
  );
}
