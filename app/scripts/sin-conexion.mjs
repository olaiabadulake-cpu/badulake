// Genera la página «sin conexión» en cada lengua a partir de las traducciones (Tarea 11.2, D-068).
// Antes era un HTML escrito a mano solo en castellano y euskera. Ahora sale de messages/*.json
// (Offline.title, Offline.text, Offline.retry) a public/sin-conexion/<lengua>.html, y el service
// worker (public/sw.js) enseña la de la lengua de la dirección. Se ejecuta solo antes de cada
// compilación (`prebuild`); para hacerlo a mano: node scripts/sin-conexion.mjs
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";

const raiz = new URL("../", import.meta.url);
const lenguas = readdirSync(new URL("messages/", raiz)).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort();
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const estilo = `html { background: #15135C; color: #fff; font-family: Roboto, system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 17px; line-height: 1.5; }
  body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; }
  header { padding: 1rem; font-weight: 900; font-size: 1.1rem; letter-spacing: .02em; text-transform: uppercase; color: #FF3FA4; }
  main { flex: 1; max-width: 42rem; width: 100%; box-sizing: border-box; margin: 0 auto; padding: 2rem 1rem; }
  h1 { font-size: 1.75rem; line-height: 1.2; margin: 0 0 0.5rem; }
  p { margin: 0 0 1rem; }
  button { min-height: 2.75rem; padding: 0.5rem 1.5rem; border-radius: 9999px; border: 3px solid #C8FF2E; background: #C8FF2E; color: #15135C; font: inherit; font-size: 1.125rem; font-weight: 600; cursor: pointer; }
  button:hover { background: #fff; border-color: #fff; }
  :focus-visible { outline: 3px solid #C8FF2E; outline-offset: 3px; }`;

mkdirSync(new URL("public/sin-conexion/", raiz), { recursive: true });
for (const l of lenguas) {
  const o = JSON.parse(readFileSync(new URL(`messages/${l}.json`, raiz), "utf8")).Offline;
  if (!o?.title || !o?.text || !o?.retry) throw new Error(`Faltan los textos Offline en ${l}`);
  const html = `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#2F2FD1">
<title>${esc(o.title)} · Badulake</title>
<style>
  ${estilo}
</style>
</head>
<body>
<header>Badulake</header>
<main id="contenido">
  <h1>${esc(o.title)}</h1>
  <p>${esc(o.text)}</p>
  <p><button type="button" onclick="location.reload()">${esc(o.retry)}</button></p>
</main>
</body>
</html>
`;
  writeFileSync(new URL(`public/sin-conexion/${l}.html`, raiz), html);
}
// La lista de lenguas del service worker, para que guarde todas las páginas.
const sw = new URL("public/sw.js", raiz);
const codigo = readFileSync(sw, "utf8");
const linea = `const LENGUAS = ${JSON.stringify(lenguas)};`;
if (!/^const LENGUAS = .*;$/m.test(codigo)) throw new Error("No encuentro la línea LENGUAS en public/sw.js");
writeFileSync(sw, codigo.replace(/^const LENGUAS = .*;$/m, linea));
console.log(`sin conexión: ${lenguas.length} lenguas`);
