import { Link } from "@tanstack/react-router";

// Link marks itself active (aria-current="page") on its route and, by default,
// on child routes too, so Work stays highlighted on case studies. "/" needs
// exact, or it would match every page.
const LINKS = [
  { to: "/", label: "About", exact: true },
  { to: "/work", label: "Work", exact: false },
] as const;

export function Navigation() {
  return (
    <nav className="flex items-center justify-between p-2 md:p-4">
      {LINKS.map(({ to, label, exact }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact }}
          className="group flex basis-1/2 justify-center"
        >
          <span className="rounded-sm px-3 py-1 font-pixel text-lg group-hover:bg-accent/50 group-aria-[current=page]:bg-accent">
            {label}
          </span>
        </Link>
      ))}
    </nav>
  );
}
