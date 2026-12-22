import type { SectorCut } from "@/lib/organismo/analitica/types";

const columns = ["Sector", "Contactos", "Registrados", "Iniciaron", "Terminaron", "Llegaron", "Nota"];

function note(value: number | null) {
  return value === null ? "—" : value.toFixed(1);
}

export function SectorPanel({ rows }: { rows: SectorCut[] }) {
  return (
    <section className="rounded-2xl border border-line bg-elevated p-6">
      <h2 className="text-h3 text-ink">Por sector</h2>
      <p className="mt-1 text-small text-ink-secondary">
        La nota solo aparece con cinco empresas o más. Nunca se muestra una empresa con su nota.
      </p>
      {rows.length === 0 ? (
        <p className="mt-4 text-small text-ink-muted">Todavía no hay contactos con sector.</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-left text-small">
            <thead className="text-micro uppercase text-ink-muted">
              <tr>
                {columns.map((column) => (
                  <th key={column} className="px-3 py-3 font-medium">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.slug}>
                  <td className="border-t border-line px-3 py-3 font-semibold text-ink">{row.name}</td>
                  <td className="border-t border-line px-3 py-3 tabular-nums text-ink">{row.contacts}</td>
                  <td className="border-t border-line px-3 py-3 tabular-nums text-ink">{row.registered}</td>
                  <td className="border-t border-line px-3 py-3 tabular-nums text-ink">{row.started}</td>
                  <td className="border-t border-line px-3 py-3 tabular-nums text-ink">{row.finished}</td>
                  <td className="border-t border-line px-3 py-3 tabular-nums text-ink">{row.arrived}</td>
                  <td className="border-t border-line px-3 py-3 tabular-nums text-ink">{note(row.average)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
