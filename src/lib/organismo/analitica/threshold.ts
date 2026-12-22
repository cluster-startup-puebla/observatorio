/** Ningún corte anónimo sale con menos de cinco empresas. */
export const MIN_SAMPLE = 5;

export function enough(size: number, min = MIN_SAMPLE) {
  return size >= min;
}
