// Página «sin conexión» en la lengua de cada persona (Tarea 11.2, D-068).
import { test, expect } from "@playwright/test";
import fr from "../messages/fr.json" with { type: "json" };
import eu from "../messages/eu.json" with { type: "json" };

for (const [lengua, m] of [["fr", fr], ["eu", eu]] as const) {
  test(`sin conexión, la página de aviso sale en la lengua de la dirección (${lengua})`, async ({ page, context }) => {
    await page.goto(`/${lengua}`);
    // El service worker guarda las páginas «sin conexión» al instalarse.
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise((r) => navigator.serviceWorker.addEventListener("controllerchange", r, { once: true }));
      }
    });
    await context.setOffline(true);
    await page.goto(`/${lengua}/que-es`).catch(() => {});
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(m.Offline.title);
    await expect(page.getByRole("button", { name: m.Offline.retry })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", lengua);
    await context.setOffline(false);
  });
}
