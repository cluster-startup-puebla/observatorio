import type { FrictionGroup } from "@/lib/organismo/analitica/frictions";

export function FrictionList({ groups }: { groups: FrictionGroup[] }) {
  if (!groups.length) return null;
  return (
    <div className="mt-6 grid gap-4">
      <h3 className="text-small font-semibold text-ink">Lo que más frena a tus empresas</h3>
      {groups.map((group) => (
        <div
          key={`${group.title}-${group.items[0]}`}
          className="rounded-xl border border-line bg-surface-subtle px-4 py-3"
        >
          <p className="text-micro uppercase text-ink-muted">{group.title}</p>
          <ol className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {group.items.map((item, index) => (
              <li key={item} className="text-small text-ink">
                {index + 1}. {item}
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}
