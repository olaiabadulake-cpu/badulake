// Estado «terminado» (Tarea 6.1). Desde la Tarea 19.1 (D-063) las reglas viven en reglas.ts;
// esto se queda como atajo para las pantallas que ya lo usaban.
import { DURACION_H, haTerminado } from "./reglas";

export const DURATION_MS = DURACION_H * 3600_000;

export function isFinished(fechaHora: string, now: Date): boolean {
  return haTerminado({ fecha_hora: fechaHora }, now);
}
