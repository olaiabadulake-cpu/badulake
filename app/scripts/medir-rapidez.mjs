// Mide lo que tarda cada página en un móvil medio con 4G lento (Tarea 16.2, D-062).
// Uso: node scripts/medir-rapidez.mjs https://badulake.vercel.app /es /eu /es/que-es
// Mediana de 3 cargas: TTFB (respuesta), FCP/LCP (se ve el contenido), load (todo cargado), KB bajados.
import { chromium, devices } from "@playwright/test";
const base = process.argv[2]; const rutas = process.argv.slice(3);
const browser = await chromium.launch();
for (const ruta of rutas) {
  const res = [];
  for (let i = 0; i < 3; i++) {
    const ctx = await browser.newContext({ ...devices["Pixel 7"] });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.addInitScript(() => { window.__lcp = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true }); });
    await page.goto(base + ruta, { waitUntil: "load" });
    await page.waitForTimeout(500);
    const m = await page.evaluate(() => { const n = performance.getEntriesByType("navigation")[0]; const bytes = performance.getEntriesByType("resource").reduce((a, r) => a + (r.transferSize || 0), n.transferSize || 0); return { ttfb: Math.round(n.responseStart), fcp: Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0), lcp: Math.round(window.__lcp), load: Math.round(n.loadEventEnd), kb: Math.round(bytes / 1024) }; });
    res.push(m); await ctx.close();
  }
  const med = (k) => res.map((r) => r[k]).sort((a, b) => a - b)[1];
  console.log(ruta.padEnd(22), "TTFB", med("ttfb"), "FCP", med("fcp"), "LCP", med("lcp"), "load", med("load"), "KB", med("kb"));
}
await browser.close();
