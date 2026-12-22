import { loadOrgAnalytics } from "@/lib/organismo/analitica/load";
import { profileView } from "@/lib/organismo/analitica/profile";
import { ParticipationPanel } from "./participation-panel";
import { ProfilePanel } from "./profile-panel";
import { SectorPanel } from "./sector-panel";

export async function OrgAnalyticsScreen({ orgId }: { orgId: string }) {
  const analytics = await loadOrgAnalytics(orgId);
  const profile = await profileView(analytics.groups);
  return (
    <div className="grid gap-6">
      <header className="grid gap-2">
        <h1 className="text-h2 text-ink">Analítica</h1>
        <p className="text-body text-ink-secondary">
          El perfil tecnológico de tus empresas, en agregado y por sector.
        </p>
      </header>
      <ParticipationPanel data={analytics.participation} />
      <ProfilePanel profile={profile} />
      <SectorPanel rows={analytics.sectors} />
    </div>
  );
}
