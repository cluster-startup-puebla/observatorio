import type { Participation } from "@/lib/organismo/analitica/types";

const stages = [
  ["contacts", "Contactos"],
  ["contacted", "Contactados"],
  ["confirmed", "Confirmaron"],
  ["registered", "Se registraron"],
  ["started", "Iniciaron diagnóstico"],
  ["finished", "Terminaron"],
  ["arrived", "Llegaron"],
] as const;

export function ParticipationPanel({ data }: { data: Participation }) {
  const max = Math.max(data.contacts, 1);
  return (
    <section className="rounded-2xl border border-line bg-elevated p-6">
      <h2 className="text-h3 text-ink">Participación</h2>
      <p className="mt-1 text-small text-ink-secondary">
        De tus contactos al diagnóstico terminado. Quién es cada uno se ve en el CRM.
      </p>
      <ol className="mt-5 grid gap-3">
        {stages.map(([key, label]) => {
          const value = data[key];
          return (
            <li key={key} className="grid gap-1">
              <div className="flex items-baseline justify-between gap-3 text-small">
                <span className="text-ink">{label}</span>
                <span className="font-semibold tabular-nums text-ink">{value}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${Math.round((value / max) * 100)}%` }}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
