// Prueba de carga «120 personas pulsan Apuntarme a la vez» (Tarea 18; repetida en la 19.1, D-063).
// SOLO contra la COPIA DE PRUEBAS: se niega a empezar si no lo es. Cuentas inventadas
// «auto-carga…@pruebas.badulake.app» (D-011), que se borran al acabar.
// Cada persona hace lo mismo que la app (src/app/[locale]/badulakes/actions.ts): mira el badulake,
// decide con lib/reglas.ts si hay plaza o va a la lista de espera, y escribe; si el candado de la
// base de datos ve otra cosa («lleno» o «hay_plaza»), vuelve a intentarlo.
// Uso (desde app/): node scripts/carga-apuntarse.mjs [personas=120] [plazas=10]
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { envPruebas } from "../e2e/ayuda.ts";
import { decidirApunte } from "../src/lib/reglas.ts";

const N = Number(process.argv[2] ?? 120);
const PLAZAS = Number(process.argv[3] ?? 10);
const env = envPruebas();
const marca = randomBytes(4).toString("hex");
const clave = `Carga-${randomBytes(9).toString("base64url")}-1`;
const nuevo = () => createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

if ((await nuevo().rpc("pruebas_auto_limpiar")).error) throw new Error("Esto no es la copia de pruebas: no se prueba nada.");

async function cuenta(i) {
  for (let intento = 0; ; intento++) {
    const sb = nuevo();
    const { data, error } = await sb.auth.signUp({
      email: `auto-carga${i}-${marca}@pruebas.badulake.app`, password: clave,
      options: { data: { fecha_nacimiento: "1990-05-05", idioma: "es" } },
    });
    if (!error && data.session) return sb;
    if (intento > 15) throw new Error(`cuenta ${i}: ${error?.message}`);
    // Límite de Supabase al crear cuentas (unas 30 cada 5 minutos por conexión). Cada intento
    // también cuenta, así que se espera algo más de un minuto antes de repetir.
    await espera(70_000);
  }
}

console.log(`Creando ${N + 1} cuentas inventadas (unos 20 minutos por el límite de Supabase)…`);
const t0 = Date.now();
const cuentas = [];
try {
for (let i = 0; i <= N; i++) {
  cuentas.push(await cuenta(i));
  if (i % 20 === 0) console.log(`  ${i + 1} (${Math.round((Date.now() - t0) / 1000)} s)`);
}
const [org, ...gente] = cuentas;

  // Badulake publicado de PLAZAS personas en total (la organizadora cuenta: PLAZAS - 1 para apuntarse).
  const equipo = nuevo();
  await equipo.auth.signInWithPassword({ email: "equipo.demo@pruebas.badulake.app", password: "Pruebas-Badulake-1" });
  await equipo.rpc("equipo_permiso_organizar", { p_correo: `auto-carga0-${marca}@pruebas.badulake.app`, p_dar: true });
  const fecha = new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 16).replace("T", " ");
  const { data: id, error } = await org.rpc("crear_badulake", {
    p_barrio: "Casco Viejo", p_ciudad: "Bilbao", p_provincia: "Bizkaia", p_descripcion: "Prueba de carga",
    p_fecha_hora: fecha, p_direccion: "Calle Carga 1", p_plazas: PLAZAS,
  });
  if (error) throw error;
  await org.from("badulakes").update({ estado: "publicado" }).eq("id", id);

  // Lo mismo que hace la app al pulsar «Apuntarme».
  async function apuntarme(sb) {
    const inicio = Date.now();
    for (let intento = 0; intento < 5; intento++) {
      const [{ data: b }, { data: dentro }, { data: enEspera }, { data: c }] = await Promise.all([
        sb.from("badulakes").select("estado, fecha_hora, plazas, oculto").eq("id", id).maybeSingle(),
        sb.from("inscripciones").select("badulake_id").eq("badulake_id", id).maybeSingle(),
        sb.from("espera").select("badulake_id").eq("badulake_id", id).maybeSingle(),
        sb.rpc("plazas_ocupadas", { p_ids: [id] }).maybeSingle(),
      ]);
      const d = decidirApunte(b, c?.ocupadas ?? 0, { organizo: false, dentro: !!dentro, enEspera: !!enEspera, suspendida: false }, new Date());
      if (d === "ya_dentro") return { r: "dentro", ms: Date.now() - inicio, intento };
      if (d === "ya_en_espera") return { r: "espera", ms: Date.now() - inicio, intento };
      const { error } = await sb.from(d === "plaza" ? "inscripciones" : "espera").insert({ badulake_id: id });
      if (!error) return { r: d === "plaza" ? "dentro" : "espera", ms: Date.now() - inicio, intento };
      if (/lleno|hay_plaza/.test(error.message)) continue;
      return { r: "error", msg: error.message, ms: Date.now() - inicio, intento };
    }
    return { r: "error", msg: "demasiados intentos", ms: Date.now() - inicio };
  }

  console.log(`${N} personas pulsan «Apuntarme» a la vez…`);
  const res = await Promise.all(gente.map(apuntarme));
  const cuenta_ = (k) => res.filter((x) => x.r === k).length;
  const tiempos = res.map((x) => x.ms).sort((a, b) => a - b);
  const puestos = (await Promise.all(gente.map((sb) => sb.rpc("mi_espera", { p_ids: [id] }).maybeSingle())))
    .map((x) => x.data?.puesto).filter(Boolean).sort((a, b) => a - b);
  const { data: c } = await org.rpc("plazas_ocupadas", { p_ids: [id] }).maybeSingle();
  const resumen = {
    dentro: cuenta_("dentro"), en_espera: cuenta_("espera"), errores: cuenta_("error"),
    apuntadas_en_la_base: c?.ocupadas, esperadas: Math.min(N, PLAZAS - 1),
    puestos_1_a_n_sin_huecos: puestos.length === cuenta_("espera") && puestos.every((p, i) => p === i + 1),
    segundas_vueltas: res.filter((x) => x.intento > 0).length,
    mediana_ms: tiempos[Math.floor(tiempos.length / 2)], max_ms: tiempos.at(-1),
    mensajes_de_error: [...new Set(res.filter((x) => x.r === "error").map((x) => x.msg))],
  };
  console.log(JSON.stringify(resumen, null, 2));
} finally {
  console.log("Borrando las cuentas inventadas…");
  for (const sb of cuentas.reverse()) await sb.rpc("borrar_mi_cuenta");
  console.log("Hecho.");
}
