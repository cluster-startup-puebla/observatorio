import type { Means } from "@/lib/organismo/analitica/means";
import { Meter } from "./meter";

const dimensions = [
  ["estadoDerecho", "Estado de derecho"],
  ["innovacion", "Innovación"],
  ["comercial", "Comercial"],
  ["satisfaction", "Satisfacción de la operación"],
  ["ismsNivel2", "Índice integral"],
] as const;

const operation = [
  ["underuse", "Uso de la tecnología"],
  ["frontier", "Frente a los líderes"],
  ["control", "Control de la operación"],
  ["traceability", "Trazabilidad"],
] as const;

export function ProfileMeters({ means }: { means: Means }) {
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <div className="grid gap-3">
        <h3 className="text-small font-semibold text-ink">Las cinco dimensiones</h3>
        {dimensions.map(([key, label]) => (
          <Meter key={key} label={label} value={means[key]} />
        ))}
      </div>
      <div className="grid gap-3">
        <h3 className="text-small font-semibold text-ink">La operación</h3>
        {operation.map(([key, label]) => (
          <Meter key={key} label={label} value={means[key]} />
        ))}
      </div>
    </div>
  );
}
