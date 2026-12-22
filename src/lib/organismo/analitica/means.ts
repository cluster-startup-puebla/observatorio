import { LIVE_IDS } from "@/lib/methodology/v2/live";
import { satSlot } from "@/lib/methodology/v2/sat";
import type { V2Question } from "@/lib/methodology/v2/types";
import { indexAnswers, itemMean } from "./item-mean";
import type { AnswerCount } from "./types";

export type Means = {
  estadoDerecho: number | null;
  innovacion: number | null;
  comercial: number | null;
  satisfaction: number | null;
  ismsNivel1: number | null;
  ismsNivel2: number | null;
  ib: number | null;
  underuse: number | null;
  frontier: number | null;
  control: number | null;
  traceability: number | null;
};

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

function mean(values: (number | null)[]): number | null {
  const kept = values.filter((value): value is number => value !== null);
  if (!kept.length) return null;
  return kept.reduce((sum, value) => sum + value, 0) / kept.length;
}

export function groupMeans(questions: V2Question[], answers: AnswerCount[], runs: number): Means {
  const byQuestion = indexAnswers(answers);
  const item = (id: string) => {
    const question = questions.find((row) => row.id === id);
    return question ? itemMean(question, byQuestion.get(id) ?? [], runs) : null;
  };
  const group = (ids: readonly string[]) => mean(ids.map(item));
  const slots = new Map<number, V2Question>();
  for (const question of questions) {
    const slot = satSlot(question.id);
    if (slot !== null && !slots.has(slot)) slots.set(slot, question);
  }
  const slotMean = (slot: number) => {
    const question = slots.get(slot);
    return question ? itemMean(question, byQuestion.get(question.id) ?? [], runs) : null;
  };
  const estadoDerecho = group(LIVE_IDS.estadoDerecho);
  const innovacion = group(LIVE_IDS.innovacion);
  const comercial = group(LIVE_IDS.comercial);
  const satisfaction = mean([1, 2, 3, 4, 5, 6, 7].map(slotMean));
  const ready = estadoDerecho !== null && innovacion !== null && comercial !== null;
  const ismsNivel1 = ready ? 0.4 * estadoDerecho + 0.3 * innovacion + 0.3 * comercial : null;
  const ismsNivel2 =
    ismsNivel1 !== null && satisfaction !== null ? 0.5 * ismsNivel1 + 0.5 * satisfaction : null;
  const rounded = (value: number | null) => (value === null ? null : round2(value));
  return {
    estadoDerecho: rounded(estadoDerecho),
    innovacion: rounded(innovacion),
    comercial: rounded(comercial),
    satisfaction: rounded(satisfaction),
    ismsNivel1: rounded(ismsNivel1),
    ismsNivel2: rounded(ismsNivel2),
    ib: ismsNivel1 !== null && satisfaction !== null ? round2(ismsNivel1 - satisfaction) : null,
    underuse: rounded(slotMean(2)),
    frontier: rounded(slotMean(3)),
    control: rounded(slotMean(6)),
    traceability: rounded(slotMean(7)),
  };
}
