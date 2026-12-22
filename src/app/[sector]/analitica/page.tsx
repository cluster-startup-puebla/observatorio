import { notFound } from "next/navigation";
import { OrgAnalyticsScreen } from "@/components/organismo/analitica/screen";
import { ownerBySlug } from "@/lib/organismo/owner";
import { redirectLegacyPiece } from "@/lib/sessions/redirect-legacy";
import { usesSupabaseAuth } from "@/lib/supabase/auth-session";

export const instant = false;

export default async function AnaliticaPage({ params }: { params: Promise<{ sector: string }> }) {
  const { sector } = await params;
  if (usesSupabaseAuth()) await redirectLegacyPiece(sector, "analitica", {});
  const owner = await ownerBySlug(sector);
  if (!owner) notFound();
  return <OrgAnalyticsScreen orgId={owner.id} />;
}
