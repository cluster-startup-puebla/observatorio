import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync("supabase/migrations/20261222120000_org_analytics.sql", "utf8");

describe("org_analytics en postgres", () => {
  it("deriva el organismo de la sesión y no lo recibe por parámetro", () => {
    expect(sql).toContain("private.current_organization_id()");
    expect(sql).not.toMatch(/org_analytics\s*\(\s*p_/);
  });

  it("solo devuelve agregados con muestra mínima", () => {
    expect(sql).toContain("having count(*) >= min_sample");
    expect(sql).toContain("case when t.finished >= min_sample then t.average end");
    expect(sql).not.toContain("'profileId'");
    expect(sql).not.toContain("'email'");
    expect(sql).not.toContain("'nombre'");
  });

  it("es definer y está cerrada al rol autenticado", () => {
    expect(sql).toContain("security definer");
    expect(sql).toContain("revoke all on function public.org_analytics() from public");
    expect(sql).toContain("revoke execute on function public.org_analytics() from anon");
    expect(sql).toContain("grant execute on function public.org_analytics() to authenticated");
  });
});
