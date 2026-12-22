import "server-only";

import { usesSupabaseAuth } from "@/lib/supabase/auth-session";
import { loadMemoryAnalytics } from "./load-memory";
import { loadSupabaseAnalytics } from "./load-supabase";
import { emptyAnalytics, type OrgAnalytics } from "./types";

export async function loadOrgAnalytics(orgId: string): Promise<OrgAnalytics> {
  if (!usesSupabaseAuth()) return loadMemoryAnalytics(orgId);
  return (await loadSupabaseAnalytics()) ?? emptyAnalytics();
}
