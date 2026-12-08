// Link styled as a button (`button` utility in app.css). Opens in a new tab;
// for in-app links use TanStack <Link className="button">.
export function LinkButton({
  href,
  primary = false,
  children,
}: {
  href: string;
  /** Gold call-to-action style */
  primary?: boolean;
  children: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={primary ? "button button-primary" : "button"}
    >
      {children}
    </a>
  );
}
