// La consulta de la lista de badulakes (/badulakes), aparte para poder medirla con
// scripts/carga-crecer.mjs exactamente como la hace la página (Tarea 16.2, D-070).
// Aguanta aunque haya miles: la base de datos busca por zona y devuelve solo los próximos
// (supabase/lista.sql); nada de pedir todos ni de mandar cientos de identificadores en la dirección.
import type { SupabaseClient } from "@supabase/supabase-js";

export type Fila = { id: string; titulo: string; fecha_hora: string; zona: string; plazas: number; estado: string };

// Cuántos se enseñan como mucho. Si hay más, la página pide buscar por zona.
export const LIMITE_LISTA = 200;

const idsDe = (data: unknown): string[] =>
  Array.isArray(data)
    ? data
        .map((x) => (typeof x === "string" ? x : (x as Record<string, unknown>)?.mis_badulakes))
        .filter((x): x is string => typeof x === "string")
    : [];

// `words` ya vienen sin tildes ni mayúsculas (normalize de lib/provincias.ts). Se quitan los
// comodines de búsqueda para que nadie pueda pedir «todo» con un «%».
export async function consultaLista(supabase: SupabaseClient, words: string[]) {
  const buscar = words.map((w) => w.replace(/[%_\\]/g, "")).filter(Boolean);
  const [{ data: rows, error }, { data: ownIds }, { data: mine }] = await Promise.all([
    supabase.rpc("lista_badulakes", { p_buscar: buscar, p_limite: LIMITE_LISTA + 1 }),
    supabase.rpc("mis_badulakes"),
    // Las reglas de acceso solo dejan leer las inscripciones propias: no hace falta filtrar.
    supabase.from("inscripciones").select("badulake_id"),
  ]);
  if (error) throw new Error(`lista: ${error.message}`);
  const todas = (rows ?? []) as Fila[];
  const hayMas = todas.length > LIMITE_LISTA;
  const filas = todas.slice(0, LIMITE_LISTA);
  const own = new Set(idsDe(ownIds));
  const joined = new Set(((mine ?? []) as { badulake_id: string }[]).map((x) => x.badulake_id));
  const ids = filas.map((r) => r.id);
  type Count = { badulake_id: string; ocupadas: number };
  type Wait = { badulake_id: string; puesto: number };
  const [c, w] = ids.length
    ? await Promise.all([supabase.rpc("plazas_ocupadas", { p_ids: ids }), supabase.rpc("mi_espera", { p_ids: ids })])
    : [{ data: [] }, { data: [] }];
  const taken = new Map(((c.data ?? []) as Count[]).map((x) => [x.badulake_id, x.ocupadas ?? 0]));
  const waiting = new Map(((w.data ?? []) as Wait[]).map((x) => [x.badulake_id, x.puesto]));
  // Los cancelados solo se enseñan a quien tenía que ver con ellos (para que vea el aviso).
  const visibles = filas.filter(
    (b) => b.estado !== "cancelado" || own.has(b.id) || joined.has(b.id) || waiting.has(b.id),
  );
  return { rows: visibles, hayMas, own, taken, joined, waiting };
}
