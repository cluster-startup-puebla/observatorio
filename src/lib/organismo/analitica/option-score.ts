import { ordinalScore } from "@/lib/methodology/v2/ordinal";
import { satSlot, steppedScore } from "@/lib/methodology/v2/sat";
import type { V2Question } from "@/lib/methodology/v2/types";

function ordinal(id: string, index: number) {
  try {
    return ordinalScore(id, index);
  } catch {
    return null;
  }
}

/** El mismo puntaje de una opción que usa la pantalla de la empresa. */
export function optionScore(question: V2Question, value: string): number | null {
  const options = question.options ?? [];
  const index = options.findIndex((option) => option.value === value);
  if (index < 0) return null;
  const slot = satSlot(question.id);
  if (slot === 5) return 60;
  if (slot !== null) {
    const scored = options[index].score;
    if (scored !== null) return scored;
    if (slot === 6 || slot === 7) return ordinal(question.id, index);
    if (slot === 1) return 20;
    return steppedScore(index, options.length);
  }
  return options[index].score ?? ordinal(question.id, index);
}
