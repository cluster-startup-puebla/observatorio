import type { Means } from "./means";

const keys = [
  "estadoDerecho",
  "innovacion",
  "comercial",
  "satisfaction",
  "ismsNivel1",
  "ismsNivel2",
  "ib",
  "underuse",
  "frontier",
  "control",
  "traceability",
] as const;

/** Promedio ponderado por empresas de cada instrumento. */
export function combineMeans(entries: { means: Means; n: number }[]): Means {
  const result = {} as Means;
  for (const key of keys) {
    const weighted = entries.flatMap(({ means, n }) => {
      const value = means[key];
      return value === null ? [] : [{ value, n }];
    });
    const size = weighted.reduce((sum, item) => sum + item.n, 0);
    result[key] = size
      ? Math.round((weighted.reduce((sum, item) => sum + item.value * item.n, 0) / size) * 100) / 100
      : null;
  }
  return result;
}
