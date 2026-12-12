// Que la encuentren (Tarea 15.2, D-061). Solo contra la COPIA DE PRUEBAS, nunca contra la real.
import { test, expect } from "@playwright/test";
import { BASE, cliente, cuentaDeRelleno, entrarApi } from "./ayuda";

test("buscadores: la copia no sale en ninguno y cada página dice su título, su lengua y sus versiones", async ({ page, request }) => {
  // La copia: robots.txt lo cierra todo y el mapa de la web está vacío.
  const robots = await (await request.get(`${BASE}/robots.txt`)).text();
  expect(robots).toMatch(/Disallow: \/\s*$/m);
  const mapa = await (await request.get(`${BASE}/sitemap.xml`)).text();
  expect(mapa).not.toContain("<loc>");

  // «Qué es»: título y descripción propios, y la misma página en las 44 lenguas (+ x-default).
  await page.goto(`${BASE}/eu/que-es`);
  await expect(page).toHaveTitle(/badulake/i);
  expect(await page.locator('meta[name="description"]').getAttribute("content")).toMatch(/dirurik gabe/i);
  expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe(`${BASE}/eu/que-es`);
  expect(await page.locator('link[rel="alternate"][hreflang]').count()).toBe(45);
  expect(await page.locator('link[rel="alternate"][hreflang="x-default"]').getAttribute("href")).toBe(`${BASE}/es/que-es`);

  // Portada: datos estructurados (schema.org) y vista previa al compartir.
  await page.goto(`${BASE}/es`);
  const datos = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(datos).toMatchObject({ "@type": "WebSite", name: "Badulake", inLanguage: "es" });
  expect(await page.locator('meta[property="og:title"]').getAttribute("content")).toContain("Badulake");

  // Textos legales: solo en castellano, así que la versión buena es /es.
  await page.goto(`${BASE}/eu/condiciones`);
  expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe(`${BASE}/es/condiciones`);
});

test("embudo: el equipo ve los números por mes y nadie más puede verlos", async () => {
  const anon = await cliente().rpc("equipo_embudo");
  expect(anon.error).not.toBeNull();
  const alguien = await cuentaDeRelleno("embudo");
  expect((await alguien.rpc("equipo_embudo")).error).not.toBeNull();
  expect((await alguien.from("embudo_mes").select("*")).data ?? []).toHaveLength(0);

  const equipo = await entrarApi("equipo.demo@pruebas.badulake.app", "Pruebas-Badulake-1");
  const { data, error } = await equipo!.rpc("equipo_embudo");
  expect(error).toBeNull();
  expect(data).toHaveLength(12);
  // La cuenta nueva de esta prueba ya cuenta en el mes actual.
  expect((data as { cuentas: number }[])[0].cuentas).toBeGreaterThan(0);
});
