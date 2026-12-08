export function TagList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li
          key={item}
          className="rounded-full bg-cream/30 px-2.5 py-0.5 text-sm"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
