// Prueba de crecimiento (Tarea 16.2, D-070; lo pidieron Laura Lacarra y Ruth del Campo):
// ¿aguanta la lista de badulakes si hay miles publicados y mucha gente mirándola a la vez?
// SOLO contra la COPIA DE PRUEBAS (se niega a empezar si no lo es). Cuenta inventada
// «auto-crecer…@pruebas.badulake.app» (D-011), que se borra al acabar con todo lo suyo.
//
// Uso (desde app/):
//   node scripts/carga-crecer.mjs crear              → crea la cuenta y dice su correo (para el SQL de relleno)
//   node scripts/carga-crecer.mjs medir [personas=50] [rondas=4]
//   node scripts/carga-crecer.mjs borrar             → borra la cuenta y todos sus badulakes
// La cuenta y su contraseña se guardan en un archivo temporal fuera del repositorio.
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { envPruebas } from "../e2e/ayuda.ts";
import { consultaLista } from "../src/lib/lista.ts";

const env = envPruebas();
const nuevo = () =>
  createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const FICHERO = join(tmpdir(), "badulake-carga-crecer.json");
const [orden = "medir", a1, a2] = process.argv.slice(2);

if ((await nuevo().rpc("pruebas_auto_limpiar")).error) throw new Error("Esto no es la copia de pruebas: no se prueba nada.");

async function entrar() {
  if (!existsSync(FICHERO)) throw new Error("Primero: node scripts/carga-crecer.mjs crear");
  const { email, clave } = JSON.parse(readFileSync(FICHERO, "utf8"));
  const sb = nuevo();
  const { error } = await sb.auth.signInWithPassword({ email, password: clave });
  if (error) throw new Error(`no se pudo entrar: ${error.message}`);
  return sb;
}

if (orden === "crear") {
  const email = `auto-crecer-${randomBytes(4).toString("hex")}@pruebas.badulake.app`;
  const clave = `Crecer-${randomBytes(9).toString("base64url")}-1`;
  const { data, error } = await nuevo().auth.signUp({
    email, password: clave, options: { data: { fecha_nacimiento: "1990-05-05", idioma: "es" } },
  });
  if (error || !data.session) throw new Error(`no se pudo crear la cuenta: ${error?.message}`);
  writeFileSync(FICHERO, JSON.stringify({ email, clave }));
  console.log(`Cuenta creada: ${email}`);
} else if (orden === "borrar") {
  const sb = await entrar();
  const { error } = await sb.rpc("borrar_mi_cuenta");
  if (error) throw new Error(`no se pudo borrar: ${error.message}`);
  rmSync(FICHERO);
  console.log("Cuenta y badulakes borrados.");
} else {
  const N = Number(a1 ?? 50);
  const RONDAS = Number(a2 ?? 4);
  const personas = await Promise.all(Array.from({ length: Math.min(N, 5) }, () => entrar()));
  const tiempos = [];
  let errores = 0;
  let filas = 0;
  let conBusqueda = 0;
  for (let r = 0; r < RONDAS; r++) {
    await Promise.all(
      Array.from({ length: N }, async (_, i) => {
        const sb = personas[i % personas.length];
        // La mitad mira la lista entera y la otra mitad busca por provincia, como en la app.
        const busca = i % 2 === 1 ? ["bizkaia", "vizcaya"] : [];
        const t0 = performance.now();
        try {
          const res = await consultaLista(sb, busca);
          tiempos.push(performance.now() - t0);
          if (busca.length) conBusqueda = res.rows.length;
          else filas = res.rows.length;
        } catch (e) {
          errores++;
          if (errores <= 3) console.error("error:", e instanceof Error ? e.message : e);
        }
      }),
    );
  }
  tiempos.sort((x, y) => x - y);
  const p = (q) => Math.round(tiempos[Math.min(tiempos.length - 1, Math.floor(q * tiempos.length))] ?? NaN);
  console.log(
    `${N} personas a la vez × ${RONDAS} rondas: ${tiempos.length} listas bien, ${errores} errores · ` +
      `mediana ${p(0.5)} ms · 95 % en menos de ${p(0.95)} ms · máximo ${p(1)} ms · ` +
      `lista entera ${filas} badulakes · búsqueda «Bizkaia» ${conBusqueda}`,
  );
}
