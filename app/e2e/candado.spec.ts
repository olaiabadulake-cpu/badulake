// Lógica al código (Tarea 19.1, D-063). La app decide con lib/reglas.ts; aquí se comprueba lo que
// queda en la base de datos: las reglas de seguridad y el último candado del cupo, como si alguien
// se saltara la app y escribiera directamente. Solo contra la COPIA DE PRUEBAS, con cuentas inventadas.
import { test, expect } from "@playwright/test";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cliente, contrasena, correo, cuentaDeRelleno, entrarApi } from "./ayuda";

const creadas: string[] = [];
test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  const { error } = await cliente().rpc("pruebas_auto_limpiar");
  if (error) throw new Error(`Esto no parece la copia de pruebas (${error.message}). No se prueba nada.`);
});

test.afterAll(async () => {
  for (const email of [...creadas].reverse()) {
    const sb = await entrarApi(email, contrasena);
    if (sb) await sb.rpc("borrar_mi_cuenta");
  }
});

async function cuenta(rol: string): Promise<SupabaseClient> {
  creadas.push(correo(rol));
  return cuentaDeRelleno(rol);
}

const apuntar = (sb: SupabaseClient, id: string) => sb.from("inscripciones").insert({ badulake_id: id });
const esperar = (sb: SupabaseClient, id: string) => sb.from("espera").insert({ badulake_id: id });

test("la base de datos no deja colarse aunque alguien se salte la app", async () => {
  // Organizadora con permiso del equipo y un badulake de 5 personas en total (4 plazas para apuntarse).
  const org = await cuenta("cand-org");
  const equipo = await entrarApi("equipo.demo@pruebas.badulake.app", "Pruebas-Badulake-1");
  expect(equipo, "no se pudo entrar con la cuenta del equipo de la copia").not.toBeNull();
  expect(["ok", "dado"]).toContain((await equipo!.rpc("equipo_permiso_organizar", { p_correo: correo("cand-org"), p_dar: true })).data);
  const fecha = new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 16).replace("T", " ");
  const { data: id, error } = await org.rpc("crear_badulake", {
    p_barrio: "Casco Viejo", p_ciudad: "Bilbao", p_provincia: "Bizkaia", p_descripcion: "Automático (candado)",
    p_fecha_hora: fecha, p_direccion: "Calle Candado 3", p_plazas: 5,
  });
  expect(error, error?.message).toBeNull();
  const bid = id as string;

  // En borrador nadie puede apuntarse.
  const a = await cuenta("cand-a");
  expect((await apuntar(a, bid)).error).not.toBeNull();
  expect((await org.from("badulakes").update({ estado: "publicado" }).eq("id", bid).select("id")).data).toHaveLength(1);

  // Quien organiza no se apunta a lo suyo.
  expect((await apuntar(org, bid)).error).not.toBeNull();
  // Nadie apunta a otra persona ni se pone «desde la lista de espera».
  const idA = (await a.auth.getUser()).data.user!.id;
  const b = await cuenta("cand-b");
  expect((await b.from("inscripciones").insert({ badulake_id: bid, persona: idA })).error).not.toBeNull();
  expect((await b.from("inscripciones").insert({ badulake_id: bid, desde_espera: true })).error).not.toBeNull();
  // Con plazas libres no se va a la lista de espera.
  expect((await esperar(a, bid)).error?.message).toMatch(/hay_plaza/);

  // 4 plazas: entran 4; la 5.ª choca con el candado y solo puede ir a la lista.
  const c = await cuenta("cand-c");
  const d = await cuenta("cand-d");
  for (const sb of [a, b, c, d]) expect((await apuntar(sb, bid)).error).toBeNull();
  const e = await cuenta("cand-e");
  expect((await apuntar(e, bid)).error?.message).toMatch(/lleno/);
  expect((await esperar(e, bid)).error).toBeNull();
  // Quien ya está dentro no se pone también en la lista; y quien espera no se cuela.
  expect((await esperar(a, bid)).error?.message).toMatch(/ya_dentro/);
  expect((await apuntar(e, bid)).error?.message).toMatch(/en_espera|lleno/);

  // Al borrarse alguien entra la primera de la lista, en la misma operación.
  expect((await d.from("inscripciones").delete().eq("badulake_id", bid)).error).toBeNull();
  const { data: dentroE } = await e.from("inscripciones").select("desde_espera").eq("badulake_id", bid).maybeSingle();
  expect(dentroE?.desde_espera).toBe(true);

  // Cancelar: solo quien organiza. La dirección exacta se borra en el acto.
  expect((await a.from("badulakes").update({ estado: "cancelado" }).eq("id", bid).select("id")).data ?? []).toHaveLength(0);
  expect((await org.from("badulakes").update({ estado: "cancelado" }).eq("id", bid).select("id")).data).toHaveLength(1);
  const { data: cancelado } = await org.from("badulakes").select("estado, cancelado_por, cancelado_en").eq("id", bid).single();
  expect(cancelado).toMatchObject({ estado: "cancelado", cancelado_por: "organizadora" });
  expect(cancelado?.cancelado_en).toBeTruthy();
  expect((await org.from("badulakes_direccion").select("direccion").eq("badulake_id", bid)).data ?? []).toHaveLength(0);
  // Cancelado: ya nadie se apunta, y no se puede «descancelar».
  const f = await cuenta("cand-f");
  expect((await apuntar(f, bid)).error).not.toBeNull();
  expect((await org.from("badulakes").update({ estado: "publicado" }).eq("id", bid).select("id")).data ?? []).toHaveLength(0);

  // Un borrador no se cancela (primero se publica).
  const { data: id2 } = await org.rpc("crear_badulake", {
    p_barrio: "Casco Viejo", p_ciudad: "Bilbao", p_provincia: "Bizkaia", p_descripcion: "Automático (borrador)",
    p_fecha_hora: fecha, p_direccion: "Calle Candado 4", p_plazas: 5,
  });
  const r = await org.from("badulakes").update({ estado: "cancelado" }).eq("id", id2 as string).select("id");
  expect(r.error !== null || (r.data ?? []).length === 0).toBe(true);

  // Las funciones de antes ya no existen.
  expect((await a.rpc("apuntarme", { p_badulake: bid })).error).not.toBeNull();
});
