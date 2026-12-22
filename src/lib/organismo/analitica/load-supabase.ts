import "server-only";

import { orgDb } from "@/lib/organismo/org-db";
import { parseAnalytics } from "./parse";
import type { OrgAnalytics } from "./types";

export async function loadSupabaseAnalytics(): Promise<OrgAnalytics | null> {
  const db = await orgDb();
  if (!db) return null;
  const result = await db.rpc("org_analytics");
  if (result.error) throw new Error(result.error.message);
  return parseAnalytics(result.data);
}
