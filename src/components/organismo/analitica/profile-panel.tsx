import type { ProfileView } from "@/lib/organismo/analitica/profile";
import { FrictionList } from "./friction-list";
import { ProfileMeters } from "./profile-meters";

const bandLabels: Record<string, string> = {
  platino: "Platino",
  oro: "Oro",
  plata: "Plata",
  bronce: "Bronce",
};

const bandOrder = ["platino", "oro", "plata", "bronce"];

function chip(text: string) {
  return (
    <span key={text} className="rounded-full border border-line bg-surface-subtle px-3 py-1 text-micro text-ink">
      {text}
    </span>
  );
}

function Empty() {
  return (
    <section className="rounded-2xl border border-line bg-elevated p-6">
      <h2 className="text-h3 text-ink">Perfil tecnológico</h2>
      <p className="mt-2 text-small text-ink-secondary">
        Se muestra cuando al menos cinco empresas de tu organismo terminan el diagnóstico. Así ninguna
        respuesta se puede atribuir a una empresa.
      </p>
    </section>
  );
}

export function ProfilePanel({ profile }: { profile: ProfileView | null }) {
  if (!profile) return <Empty />;
  const bands = bandOrder.filter((band) => (profile.bands[band] ?? 0) > 0);
  return (
    <section className="rounded-2xl border border-line bg-elevated p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-h3 text-ink">Perfil tecnológico</h2>
          <p className="mt-1 text-small text-ink-secondary">
            {profile.n} empresas que terminaron, en agregado y sin nombre.
          </p>
        </div>
        <div className="text-right">
          <p className="text-h2 tabular-nums text-ink">{profile.average === null ? "—" : profile.average.toFixed(1)}</p>
          <p className="text-micro uppercase text-ink-muted">Nota promedio</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {bands.map((band) => chip(`${bandLabels[band] ?? band} · ${profile.bands[band]}`))}
        {profile.gap ? chip(profile.gap) : null}
      </div>
      <ProfileMeters means={profile.means} />
      <FrictionList groups={profile.frictions} />
    </section>
  );
}
