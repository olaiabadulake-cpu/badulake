// Repaso de seguridad (Tarea 8.5, D-059): cada queja de David Pardo convertida en una prueba que se repite
// sola antes de cada commit y en GitHub. Con cuentas inventadas en la COPIA DE PRUEBAS, que se borran al acabar.
// Solo la última prueba mira la web real, y solo leyendo (como cualquier visitante).
import { test, expect, type Browser } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import type { SupabaseClient } from "@supabase/supabase-js";
import { t, correo, contrasena, cliente, cuentaDeRelleno, entrarApi } from "./ayuda";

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

// Todas las tablas de la base de datos (supabase/*.sql).
const TABLAS = [
  "avisos_ajustes", "avisos_cola", "avisos_fichas", "badulakes", "badulakes_direccion", "bloqueados", "denuncias",
  "dia_estado", "dia_personas", "equipo", "espera", "impacto", "inscripciones", "interes", "lista_espera",
  "perfiles", "permiso_organizar", "push_suscripciones", "solicitudes_organizar", "suspendidas",
];
// Tablas que guardan datos de personas: con sesión, cada una ve como mucho lo suyo.
const DE_PERSONAS = ["perfiles", "inscripciones", "espera", "dia_personas", "interes", "push_suscripciones"];

async function filas(sb: SupabaseClient, tabla: string, columnas = "*") {
  const { data, error } = await sb.from(tabla).select(columnas).limit(50);
  return error ? null : (data as unknown as Record<string, unknown>[]);
}

test("sin sesión no se lee ninguna tabla ni se llama a ninguna función", async () => {
  const anon = cliente();
  for (const tabla of TABLAS) {
    const r = await filas(anon, tabla);
    expect(r === null || r.length === 0, `sin sesión se lee ${tabla}`).toBe(true);
  }
  const uuid = "00000000-0000-0000-0000-000000000000";
  for (const [fn, args] of [
    ["se_puede_apuntar", { p_badulake: uuid }], ["plazas_ocupadas", { p_ids: [uuid] }],
    ["experiencia_organizadora", { p_badulake: uuid }], ["mis_badulakes", {}], ["puedo_organizar", {}],
    ["borrar_mi_cuenta", {}], ["equipo_permiso_organizar", { p_correo: "x@y.z", p_dar: true }],
  ] as const) {
    const { error } = await anon.rpc(fn, args);
    expect(error, `sin sesión se puede llamar a ${fn}`).not.toBeNull();
  }
});

test("con sesión nadie ve el correo, la cuenta ni las inscripciones de otra persona", async ({ browser }) => {
  // Organizadora con permiso del equipo (cuenta inventada de la copia) y dos personas que se apuntan.
  creadas.push(correo("seg-org"));
  const org = await cuentaDeRelleno("seg-org");
  const equipo = await entrarApi("equipo.demo@pruebas.badulake.app", "Pruebas-Badulake-1");
  expect(equipo, "no se pudo entrar con la cuenta del equipo de la copia").not.toBeNull();
  const { data: permiso } = await equipo!.rpc("equipo_permiso_organizar", { p_correo: correo("seg-org"), p_dar: true });
  expect(["ok", "dado"]).toContain(permiso);
  const fecha = new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 16).replace("T", " ");
  const { data: id, error } = await org.rpc("crear_badulake", {
    p_barrio: "Casco Viejo", p_ciudad: "Bilbao", p_provincia: "Bizkaia", p_descripcion: "Automático (prueba de seguridad)",
    p_fecha_hora: fecha, p_direccion: "Calle Secreta 9", p_plazas: 10,
  });
  expect(error, error?.message).toBeNull();
  const pub = await org.from("badulakes").update({ estado: "publicado" }).eq("id", id as string).select("id");
  expect(pub.error, pub.error?.message).toBeNull();
  const idOrg = (await org.auth.getUser()).data.user!.id;

  creadas.push(correo("seg-ane"));
  const ane = await cuentaDeRelleno("seg-ane");
  creadas.push(correo("seg-mikel"));
  const mikel = await cuentaDeRelleno("seg-mikel");
  const idAne = (await ane.auth.getUser()).data.user!.id;

  // Antes de apuntarse, la dirección no se ve.
  expect((await filas(mikel, "badulakes_direccion")) ?? []).toHaveLength(0);
  expect((await ane.from("inscripciones").insert({ badulake_id: id })).error).toBeNull();
  expect((await mikel.from("inscripciones").insert({ badulake_id: id })).error).toBeNull();

  // Quién organiza no se puede pedir (D-024).
  expect(await filas(mikel, "badulakes", "organizadora"), "se ve quién organiza").toBeNull();

  // Cada tabla con datos de personas: solo lo propio, nunca la cuenta de otra.
  for (const tabla of DE_PERSONAS) {
    const r = await filas(mikel, tabla);
    const texto = JSON.stringify(r ?? []);
    expect(texto.includes(idAne) || texto.includes(idOrg), `${tabla} enseña a otra persona`).toBe(false);
    expect(texto.includes("@"), `${tabla} enseña un correo`).toBe(false);
  }
  for (const tabla of TABLAS.filter((x) => !DE_PERSONAS.includes(x) && x !== "badulakes" && x !== "badulakes_direccion")) {
    const texto = JSON.stringify((await filas(mikel, tabla)) ?? []);
    expect(texto.includes(idAne) || texto.includes(idOrg) || texto.includes("@"), `${tabla} enseña datos de otra persona`).toBe(false);
  }

  // Lo que la web manda al navegador (la página entera, también los datos escondidos): ni correos ni cuentas ajenas.
  const html = await paginaCon(browser, correo("seg-mikel"), `/es/badulakes/${id}`);
  expect(html).toContain("Calle Secreta 9");
  for (const ajeno of [correo("seg-org"), correo("seg-ane"), idOrg, idAne]) expect(html).not.toContain(ajeno);
});

async function paginaCon(browser: Browser, email: string, ruta: string): Promise<string> {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/es/entrar");
  await page.getByLabel(t("Account.email")).fill(email);
  await page.getByLabel(t("Account.password"), { exact: true }).fill(contrasena);
  await page.getByRole("button", { name: t("Account.signInSubmit") }).click();
  await expect(page).toHaveURL(/\/es\/badulakes$/);
  const res = await page.request.get(ruta);
  const html = await res.text();
  await page.context().close();
  return html;
}

test("contraseñas: ninguna por defecto y nada de menos de 8 letras", async ({ page }) => {
  // La web no deja crear una cuenta con 7 letras (y el Supabase real tampoco desde el 19/11/2026, D-023).
  await page.goto("/es/registro");
  await page.getByLabel(t("Account.email")).fill(correo("seg-corta"));
  await page.getByLabel(t("Account.password"), { exact: true }).fill("1234567");
  await page.getByLabel(t("Account.birthdate")).fill("1990-05-05");
  await page.getByRole("button", { name: t("Account.signUpSubmit") }).click();
  await expect(page).toHaveURL(/\/es\/registro/);
  expect(await entrarApi(correo("seg-corta"), "1234567"), "se creó una cuenta con 7 letras").toBeNull();
  // No hay cuentas con contraseñas típicas.
  for (const [email, pass] of [["admin@badulake.app", "admin"], ["admin@badulake.app", "12345678"], ["hola@badulake.app", "password"]]) {
    expect(await entrarApi(email, pass)).toBeNull();
  }
});

const PUBLICAS = ["/es", "/eu", "/es/que-es", "/es/hola", "/es/entrar", "/es/registro", "/es/privacidad"];

test("contraste y accesibilidad básica (WCAG AA) en las páginas públicas", async ({ page }) => {
  for (const ruta of PUBLICAS) {
    await page.goto(ruta);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    const fallos = r.violations.map((v) => `${ruta} · ${v.id}: ${v.nodes.length} (${v.nodes[0]?.target.join(" ")})`);
    expect(fallos, fallos.join("\n")).toEqual([]);
  }
});

test("letra ampliable: se puede hacer zoom y con la letra al doble no hay que mover la página de lado", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const ruta of ["/es", "/es/que-es", "/es/entrar", "/es/registro"]) {
    await page.goto(ruta);
    const viewport = await page.locator('meta[name="viewport"]').getAttribute("content");
    expect(viewport ?? "").not.toMatch(/maximum-scale|user-scalable\s*=\s*(no|0)/);
    await page.addStyleTag({ content: "html{font-size:200% !important}" });
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(ancho, `${ruta} se sale de lado con la letra al doble`).toBeLessThanOrEqual(375 + 2);
  }
});

test("sin texto metido en imágenes: toda imagen tiene texto alternativo y no hay fotos con letras", async ({ page }) => {
  for (const ruta of PUBLICAS) {
    await page.goto(ruta);
    const sinAlt = await page.locator("img:not([alt])").count();
    expect(sinAlt, `${ruta}: imágenes sin texto alternativo`).toBe(0);
    const fotos = await page.locator("img[src$='.png'], img[src$='.jpg'], img[src$='.jpeg'], img[src$='.webp']").count();
    expect(fotos, `${ruta}: hay fotos (comprobar que no lleven texto)`).toBe(0);
  }
});

test("web real: solo https, escudos puestos y la copia de pruebas fuera de Google", async ({ request }) => {
  const http = await request.get("http://badulake.app/", { maxRedirects: 0 });
  expect([301, 307, 308]).toContain(http.status());
  expect(http.headers()["location"]).toMatch(/^https:\/\/badulake\.app\//);
  const real = await request.get("https://badulake.app/es");
  expect(real.status()).toBe(200);
  const h = real.headers();
  expect(h["strict-transport-security"]).toMatch(/max-age=\d{7,}/);
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-powered-by"]).toBeUndefined();
  // La web real está cerrada hasta el lanzamiento (D-018): sin cuentas.
  expect((await request.get("https://badulake.app/es/registro")).status()).toBe(404);
  const copia = await (await request.get("https://badulake-pruebas.vercel.app/es")).text();
  expect(copia).toMatch(/<meta name="robots" content="noindex, nofollow"/);
});
