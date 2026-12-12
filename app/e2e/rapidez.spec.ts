// Rapidez en el móvil (Tarea 16.2, D-062). Un móvil medio con 4G lento: se tiene que ver el
// contenido en menos de 2,5 s y la página no puede pesar más de 450 KB. Solo contra la copia.
import { test, expect, devices } from "@playwright/test";
import { BASE } from "./ayuda";

test.use({ ...devices["Pixel 7"] });

for (const ruta of ["/es", "/es/que-es", "/es/entrar", "/bg"]) {
  test(`${ruta} se ve rápido en un móvil con 4G lento y pesa poco`, async ({ page, context }) => {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.addInitScript(() => {
      (window as unknown as { __lcp: number }).__lcp = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries()) (window as unknown as { __lcp: number }).__lcp = e.startTime; })
        .observe({ type: "largest-contentful-paint", buffered: true });
    });
    await page.goto(BASE + ruta, { waitUntil: "load" });
    await page.waitForTimeout(500);
    const m = await page.evaluate(() => {
      const n = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
      const r = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      return {
        lcp: (window as unknown as { __lcp: number }).__lcp,
        kb: r.reduce((a, x) => a + (x.transferSize || 0), n.transferSize || 0) / 1024,
        sentry: r.some((x) => /sentry/i.test(x.name)),
      };
    });
    expect(m.lcp, "tarda demasiado en verse").toBeLessThan(2500);
    expect(m.kb, "la página pesa demasiado").toBeLessThan(450);
    expect(m.sentry, "Sentry no se descarga si está apagado").toBe(false);
  });
}
