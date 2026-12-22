import { OrgAnalyticsScreen } from "@/components/organismo/analitica/screen";
import { requirePieceOwner } from "@/lib/sessions/require-session";

export const instant = false;

export default async function AnaliticaPage({
  params,
}: {
  params: Promise<{ slug: string; piece: string }>;
}) {
  const { slug, piece } = await params;
  const { owner } = await requirePieceOwner(slug, piece);
  return <OrgAnalyticsScreen orgId={owner.id} />;
}
