// Recorrido de una usuaria nueva (Tarea 7.2, D-064). Daniel Torres Burriel, en la grabación: la gente
// no lee, no entendía qué es Badulake, había botones que no respondían y no sabía cuándo ni para qué
// necesita la app. Rafa propuso simular a gente nueva que entra desde la portada. Eso hace esta prueba,
// con un móvil y sin cuenta, contra la COPIA DE PRUEBAS.
import { test, expect, devices, type Page } from "@playwright/test";
import { BASE, contrasena, correo, cuentaDeRelleno, entrarApi, t } from "./ayuda";

test.use({ ...devices["Pixel 7"] });

// Lo que se ve sin mover la pantalla.
async function primeraPantalla(page: Page) {
  return page.evaluate(() => {
    const alto = window.innerHeight;
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && r.top < alto && r.bottom > 0 && s.visibility !== "hidden" && !el.closest("[aria-hidden=true]");
    };
    const main = [...document.querySelectorAll("main")].find(visible)!;
    // El bloque de arriba de la portada (título, frase y botón). Lo de más abajo (cifras, «Qué es»)
    // puede asomar según el móvil y los datos, y no cuenta.
    const arriba = main.querySelector(".pagina")!;
    const textos = [...arriba.querySelectorAll("h1, h2, p, li, a, button")].filter(visible).map((e) => (e as HTMLElement).innerText.trim());
    const botones = [...main.querySelectorAll(".boton")].filter(visible).map((e) => ({ texto: (e as HTMLElement).innerText.trim(), href: e.getAttribute("href") }));
    return { palabras: textos.join(" ").split(/\s+/).filter(Boolean).length, botones };
  });
}

test("la portada se entiende sin leer mucho: qué es, en una frase, y un solo botón", async ({ page }) => {
  await page.goto(`${BASE}/es`);
  // El botón de arriba depende de si hay sesión: se espera a que la página termine de decidirlo.
  await expect(page.locator("main .boton").getByText(t("Nav.signUp"))).toBeVisible();
  const { palabras, botones } = await primeraPantalla(page);
  expect(palabras, "demasiado texto en la primera pantalla").toBeLessThanOrEqual(30);
  expect(botones, "tiene que haber un solo botón principal a la vista").toHaveLength(1);
  // Qué es Badulake, ya en la primera pantalla.
  await expect(page.getByRole("heading", { level: 1 })).toContainText(t("Home.heroSobra"));
  await expect(page.getByText(t("Home.tagline"))).toBeInViewport();
  // El botón dice adónde lleva y lleva allí (con las cuentas abiertas: crear cuenta).
  expect(botones[0].texto).toBe(t("Nav.signUp"));
  await page.getByRole("link", { name: t("Nav.signUp") }).first().click();
  await expect(page).toHaveURL(/\/es\/registro$/);
  // Para qué la cuenta: apuntarse y ver la dirección. Gratis y para mayores de 18.
  await expect(page.getByText(t("Account.signUpIntro"))).toBeVisible();
});

test("«Qué es un badulake» está a un toque y se lee en un momento", async ({ page }) => {
  await page.goto(`${BASE}/es`);
  // El menú del móvil es el desplegable propio del navegador (<details>): responde al dedo, al teclado
  // y a los lectores de pantalla sin código.
  const menu = page.locator("details.menu-movil");
  await expect(menu).not.toHaveAttribute("open");
  await menu.locator("summary").click();
  await expect(menu).toHaveAttribute("open", "");
  await page.getByRole("navigation", { name: t("Nav.label") }).getByRole("link", { name: t("Nav.whatIs") }).click();
  await expect(page).toHaveURL(/\/es\/que-es$/);
  await expect(page.getByRole("heading", { level: 1, name: t("WhatIs.title") })).toBeVisible();
  // Cuatro pasos cortos: cuenta, apuntarse (y la dirección), ir, intercambiar.
  // (Next.js guarda la página anterior escondida: solo cuenta lo que se ve.)
  const pasos = page.locator("main ol li:visible");
  await expect(pasos).toHaveCount(4);
  for (const paso of await pasos.allInnerTexts()) {
    expect(paso.split(/\s+/).length, `paso demasiado largo: ${paso}`).toBeLessThanOrEqual(16);
  }
  // Volver al inicio, siempre a mano (Tarea 11.2): el logotipo, que se lee «Badulake, portada».
  await expect(page.getByRole("link", { name: t("Nav.home") })).toBeVisible();
});

test("ningún botón se queda sin responder", async ({ page, context, request }) => {
  // Todo lo que parece un botón es un enlace o un botón de verdad, y los enlaces llevan a algún sitio.
  for (const ruta of ["/es", "/es/que-es", "/es/registro", "/es/entrar"]) {
    await page.goto(`${BASE}${ruta}`);
    const falsos = await page.locator(".boton, .boton-2").evaluateAll((els) =>
      els.filter((e) => !(e instanceof HTMLButtonElement) && e.tagName !== "SUMMARY" && !(e instanceof HTMLAnchorElement && e.getAttribute("href"))).length);
    expect(falsos, `${ruta}: algo parece un botón y no lo es`).toBe(0);
    const enlaces = await page.locator("main a[href^='/']").evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute("href")!))]);
    for (const href of enlaces) {
      const r = await request.get(`${BASE}${href.split("#")[0]}`);
      expect(r.status(), `${ruta}: el enlace ${href} no lleva a ningún sitio`).toBeLessThan(400);
    }
  }

  // Con la red lenta, al pulsar, el botón cambia en el acto a «Enviando…» y no se puede pulsar dos veces.
  const rol = "nueva";
  await cuentaDeRelleno(rol);
  try {
    await page.goto(`${BASE}/es/entrar`);
    await page.getByLabel(t("Account.email")).fill(correo(rol));
    await page.getByLabel(t("Account.password"), { exact: true }).fill(contrasena);
    await page.getByRole("button", { name: t("Account.signInSubmit") }).click();
    await expect(page).toHaveURL(/\/es\/badulakes$/);
    await page.goto(`${BASE}/es/badulakes/nuevo`);
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 1500, downloadThroughput: 200_000, uploadThroughput: 100_000 });
    await page.getByRole("button", { name: t("Badulake.wantButton") }).click();
    const enviando = page.getByRole("button", { name: t("Account.pending") });
    await expect(enviando).toBeVisible({ timeout: 1000 });
    await expect(enviando).toBeDisabled();
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await expect(page.getByText(t("Badulake.wantDone"))).toBeVisible();
  } finally {
    const sb = await entrarApi(correo(rol), contrasena);
    if (sb) await sb.rpc("borrar_mi_cuenta");
  }
});
