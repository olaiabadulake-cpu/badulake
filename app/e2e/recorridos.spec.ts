// Recorridos clave de Badulake, hechos por un navegador como los haría una usuaria (Tarea 22.1, D-055).
// Lo que antes OlaIA comprobaba a mano: registrarse, crear un badulake, apuntarse, lista de espera, borrarse,
// Modo badulake y borrar la cuenta. Todo con cuentas inventadas en la COPIA DE PRUEBAS, que se borran al acabar.
import { test, expect, type Page, type Browser } from "@playwright/test";
import type { SupabaseClient } from "@supabase/supabase-js";
import { t, correo, contrasena, cliente, cuentaDeRelleno, entrarApi, fechaFormulario } from "./ayuda";

const avisoDe = (page: Page, texto: string) => page.getByText(texto, { exact: false }).first();

async function entrarWeb(browser: Browser, email: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/es/entrar");
  await page.getByLabel(t("Account.email")).fill(email);
  await page.getByLabel(t("Account.password"), { exact: true }).fill(contrasena);
  await page.getByRole("button", { name: t("Account.signInSubmit") }).click();
  await expect(page).toHaveURL(/\/es\/badulakes$/);
  return page;
}

// Las cuentas creadas en esta ejecución, para borrarlas pase lo que pase.
const creadas: string[] = [];

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  // Seguridad: la función solo existe en la copia. Si esto falla, NO es la copia y no se sigue.
  const { error } = await cliente().rpc("pruebas_auto_limpiar");
  if (error) throw new Error(`Esto no parece la copia de pruebas (${error.message}). No se prueba nada.`);
});

test.afterAll(async () => {
  // Primero las asistentes y al final la organizadora: así su badulake se borra entero y no queda nada.
  for (const email of [...creadas].reverse()) {
    const sb = await entrarApi(email, contrasena);
    if (sb) await sb.rpc("borrar_mi_cuenta");
  }
});

test("páginas públicas: portada, qué es y 404", async ({ page }) => {
  for (const ruta of ["/es", "/eu", "/es/que-es", "/eu/que-es", "/es/hola"]) {
    const r = await page.goto(ruta);
    expect(r?.status(), ruta).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
  }
  const r = await page.goto("/es/esto-no-existe");
  expect(r?.status()).toBe(404);
});

test("portada en el móvil: una sola idea, un solo botón y el menú desplegable (Tarea 14.2)", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true })).newPage();
  await page.goto("/es");
  const h1 = page.locator("h1");
  await expect(h1).toContainText(t("Home.heroSobra"));
  await expect(h1).toContainText(t("Home.heroFalta"));
  // Sin sesión, el único botón de arriba es «Crear cuenta».
  await expect(page.locator("main").getByRole("link", { name: t("Nav.signUp"), exact: true })).toBeVisible();
  // El menú está recogido y se abre con «Menú»; todo lo que se pulsa mide al menos 44 px de alto.
  const menu = page.getByText(t("Nav.menu"), { exact: true });
  await expect(page.getByRole("link", { name: t("Nav.signIn") })).toBeHidden();
  await menu.click();
  await expect(page.getByRole("link", { name: t("Nav.homeLink"), exact: true })).toBeVisible();
  const entrar = page.getByRole("link", { name: t("Nav.signIn") });
  await expect(entrar).toBeVisible();
  expect((await entrar.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press("Escape");
  await expect(entrar).toBeHidden();
  // Nada se sale por los lados.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("registro: si falta la edad, avisa junto al campo y no borra lo escrito", async ({ page }) => {
  await page.goto("/es/registro");
  await page.getByLabel(t("Account.email")).fill("alguien@pruebas.badulake.app");
  await page.getByLabel(t("Account.password"), { exact: true }).fill(contrasena);
  const hoy = new Date();
  await page.getByLabel(t("Account.birthdate")).fill(`${hoy.getFullYear() - 10}-01-01`);
  await page.getByRole("button", { name: t("Account.signUpSubmit") }).click();
  await expect(page.getByRole("alert").first()).toBeVisible();
  // Tarea 11.2: no se borra nada (tampoco la contraseña) y solo se marca el campo que falla.
  await expect(page.getByLabel(t("Account.email"))).toHaveValue("alguien@pruebas.badulake.app");
  await expect(page.getByLabel(t("Account.password"), { exact: true })).toHaveValue(contrasena);
  await expect(page.getByLabel(t("Account.birthdate"))).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByLabel(t("Account.email"))).not.toHaveAttribute("aria-invalid", "true");
});

test("lista de espera: si el correo está mal, no borra la zona (Tarea 11.2)", async ({ page }) => {
  await page.goto("/es");
  const form = page.locator("#lista-espera");
  await form.getByLabel(t("Waitlist.email")).fill("esto-no-es-un-correo");
  await form.getByLabel(t("Waitlist.zone")).fill("Sant Boi de Llobregat");
  await form.getByRole("button", { name: t("Waitlist.submit") }).click();
  await expect(form.getByLabel(t("Waitlist.email"))).toHaveAttribute("aria-invalid", "true");
  await expect(form.getByLabel(t("Waitlist.zone"))).toHaveValue("Sant Boi de Llobregat");
  await expect(form.getByLabel(t("Waitlist.zone"))).not.toHaveAttribute("aria-invalid", "true");
  await expect(form.getByLabel(t("Waitlist.email"))).toHaveValue("esto-no-es-un-correo");
  // Tarea 12.1: aviso corto de privacidad junto al botón.
  await expect(form.getByText(t("Waitlist.notice"))).toBeVisible();
});

test("recorrido completo: registrarse, organizar, apuntarse, lista de espera, borrarse, Modo badulake y borrar la cuenta", async ({ browser }) => {
  // 1. La organizadora crea su cuenta en la web.
  const orgEmail = correo("org");
  creadas.push(orgEmail);
  const org = await (await browser.newContext()).newPage();
  await org.goto("/es/registro");
  await org.getByLabel(t("Account.email")).fill(orgEmail);
  await org.getByLabel(t("Account.password"), { exact: true }).fill(contrasena);
  await org.getByLabel(t("Account.birthdate")).fill("1988-03-14");
  await org.getByRole("button", { name: t("Account.signUpSubmit") }).click();
  // En la copia «Confirm email» está apagado: se entra directamente a la lista de badulakes.
  await expect(org, "¿«Confirm email» encendido en la copia? Ver docs/pruebas.md").toHaveURL(/\/es\/badulakes$/);

  // 2. Aún no ha ido a ningún badulake: no puede organizar.
  await org.goto("/es/badulakes/nuevo");
  await expect(avisoDe(org, t("Badulake.notYetTitle"))).toBeVisible();

  // 3. El equipo le da permiso (como en /equipo).
  const equipo = await entrarApi("equipo.demo@pruebas.badulake.app", "Pruebas-Badulake-1");
  expect(equipo, "no se pudo entrar con la cuenta del equipo de la copia").not.toBeNull();
  const { data: permiso } = await equipo!.rpc("equipo_permiso_organizar", { p_correo: orgEmail, p_dar: true });
  expect(["ok", "dado"]).toContain(String(permiso));

  // 4. Crea y publica un badulake de 5 plazas (ella + 4).
  await org.goto("/es/badulakes/nuevo");
  await org.getByLabel(t("Badulake.neighborhood")).fill("Barrio Automático");
  await org.getByLabel(t("Badulake.city")).fill("Villaprueba");
  await org.getByLabel(t("Badulake.province")).fill("Barcelona");
  await org.getByLabel(t("Badulake.description")).fill("Badulake inventado de las pruebas automáticas. Se borra solo.");
  await org.getByLabel(t("Badulake.date")).fill(fechaFormulario(5));
  await org.getByLabel(t("Badulake.address")).fill("Calle Inventada 1");
  // Tarea 11.2: con un dato mal (11 plazas), solo se marca ese campo y no se borra nada.
  await org.getByLabel(t("Badulake.seats")).fill("11");
  await org.getByRole("button", { name: t("Badulake.publish"), exact: true }).click();
  await expect(org.getByLabel(t("Badulake.seats"))).toHaveAttribute("aria-invalid", "true");
  await expect(org.getByLabel(t("Badulake.city"))).toHaveValue("Villaprueba");
  await expect(org.getByLabel(t("Badulake.address"))).toHaveValue("Calle Inventada 1");
  await expect(org.getByLabel(t("Badulake.city"))).not.toHaveAttribute("aria-invalid", "true");
  // Tarea 12.1: con un taco en la descripción, no se publica y se dice por qué.
  await org.getByLabel(t("Badulake.seats")).fill("5");
  await org.getByLabel(t("Badulake.description")).fill("Traed ropa, que lo de siempre es una mierda");
  await org.getByRole("button", { name: t("Badulake.publish"), exact: true }).click();
  await expect(org.getByLabel(t("Badulake.description"))).toHaveAttribute("aria-invalid", "true");
  await expect(avisoDe(org, t("Badulake.errors.offensive"))).toBeVisible();
  await org.getByLabel(t("Badulake.description")).fill("Badulake inventado de las pruebas automáticas. Se borra solo.");
  await org.getByRole("button", { name: t("Badulake.publish"), exact: true }).click();
  await expect(org).toHaveURL(/\/es\/badulakes\/[0-9a-f-]{36}$/);
  await expect(avisoDe(org, t("Badulake.statusPublished"))).toBeVisible();
  const id = /badulakes\/([0-9a-f-]{36})/.exec(org.url())![1];

  // «Salir» se ve en el menú en cualquier página (Tarea 11.2).
  await expect(org.getByRole("navigation", { name: t("Nav.label") }).getByRole("button", { name: t("Account.signOut") })).toBeVisible();

  // 5. Dos personas de relleno se apuntan (ella + 2 = 3 de 5).
  const relleno: SupabaseClient[] = [];
  for (const rol of ["r1", "r2"]) {
    creadas.unshift(correo(rol));
    const sb = await cuentaDeRelleno(rol);
    relleno.push(sb);
    // Como hace la app (Tarea 19.1, D-063): se inserta la inscripción; la base de datos pone el candado.
    const { error } = await sb.from("inscripciones").insert({ badulake_id: id });
    expect(error, error?.message).toBeNull();
  }

  // 6. Ane se apunta desde la web (4 de 5) y ve la dirección exacta.
  creadas.unshift(correo("ane"));
  await cuentaDeRelleno("ane");
  const ane = await entrarWeb(browser, correo("ane"));
  await ane.goto(`/es/badulakes/${id}`);
  await expect(avisoDe(ane, t("Badulake.addressAfterJoin"))).toBeVisible();
  // Confianza al apuntarse (Tarea 6.5): cuántas van y la experiencia de quien organiza (solo números).
  await expect(ane.getByText("Van 3 personas, contando a quien organiza.")).toBeVisible();
  await expect(ane.getByText("Quien organiza tiene permiso del equipo de Badulake para organizar.")).toBeVisible();
  await ane.getByRole("button", { name: t("Badulake.join"), exact: true }).click();
  await expect(avisoDe(ane, t("Badulake.notices.apuntada"))).toBeVisible();
  await expect(avisoDe(ane, "Calle Inventada 1")).toBeVisible();

  // 7. Otra persona de relleno llena el badulake (5 de 5).
  creadas.unshift(correo("r3"));
  const r3 = await cuentaDeRelleno("r3");
  expect((await r3.from("inscripciones").insert({ badulake_id: id })).error).toBeNull();

  // 8. Mikel llega tarde: el botón es «Ponerme en lista de espera» y queda la 1.ª.
  creadas.unshift(correo("mikel"));
  await cuentaDeRelleno("mikel");
  const mikel = await entrarWeb(browser, correo("mikel"));
  await mikel.goto(`/es/badulakes/${id}`);
  await expect(mikel.getByRole("button", { name: t("Badulake.join"), exact: true })).toHaveCount(0);
  await mikel.getByRole("button", { name: t("Badulake.joinWaitlist") }).click();
  await expect(avisoDe(mikel, t("Badulake.notices.en_espera"))).toBeVisible();
  await expect(avisoDe(mikel, t("Badulake.waitingPosition", { position: 1 }))).toBeVisible();
  await expect(mikel.getByText("Calle Inventada 1")).toHaveCount(0);

  // 9. Ane se borra: su plaza pasa en el acto a Mikel, que ya ve la dirección.
  await ane.getByRole("button", { name: t("Badulake.leave"), exact: true }).click();
  await expect(avisoDe(ane, t("Badulake.notices.borrada"))).toBeVisible();
  await mikel.reload();
  await expect(avisoDe(mikel, t("Badulake.fromWaitlist"))).toBeVisible();
  await expect(avisoDe(mikel, "Calle Inventada 1")).toBeVisible();

  // 10. Modo badulake: se mueve el badulake a «dentro de una hora» (solo se puede en la copia) y la
  //     organizadora sortea el orden.
  const orgApi = await entrarApi(orgEmail, contrasena);
  expect((await orgApi!.rpc("pruebas_auto_a_hoy", { p_badulake: id })).data).toBe("ok");
  await org.goto(`/es/badulakes/${id}`);
  await org.getByRole("link", { name: t("Badulake.dayMode") }).click();
  await expect(org).toHaveURL(new RegExp(`/es/badulakes/${id}/dia$`));
  await expect(org.getByRole("heading", { name: t("Dia.title") })).toBeVisible();
  await org.getByRole("button", { name: t("Dia.drawButton") }).click();
  await org.getByRole("button", { name: t("Dia.drawYes") }).click();
  await expect(avisoDe(org, t("Dia.drawn"))).toBeVisible();
  // Mikel ve su puesto para enseñar sus cosas.
  await mikel.goto(`/es/badulakes/${id}`);
  await expect(mikel.getByText(/Enseñas tus objetos en el puesto \d+\.º/)).toBeVisible();

  // 11. Las demás se borran (por la base de datos) y la organizadora borra su cuenta desde la web.
  for (const email of creadas.filter((e) => e !== orgEmail)) {
    const sb = await entrarApi(email, contrasena);
    expect((await sb!.rpc("borrar_mi_cuenta")).data).toBe("ok");
  }
  creadas.splice(0, creadas.length, orgEmail);
  await org.goto("/es/cuenta");
  await org.getByLabel(t("Account.deleteLabel", { word: t("Account.deleteWord") })).fill(t("Account.deleteWord"));
  await org.getByRole("button", { name: t("Account.deleteSubmit") }).click();
  await expect(org).toHaveURL(/\/es\?aviso=borrada$/);
  creadas.length = 0;
  // Ya no puede entrar.
  expect(await entrarApi(orgEmail, contrasena)).toBeNull();
});
