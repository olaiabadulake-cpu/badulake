// Las 44 lenguas tienen los mismos textos que el castellano (Tarea 22.1, D-055).
// Si se añade un texto en es.json y falta en otra lengua, esta prueba falla y dice cuál (docs/traducciones.md:
// todo texto nuevo va a las 44 lenguas a la vez). Excepción a propósito: los textos legales y el panel del
// equipo se quedan en castellano mientras sean borradores (D-053 y teamLang()).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const dir = new URL("../messages/", import.meta.url);
const read = (f: string) => JSON.parse(readFileSync(new URL(f, dir), "utf8"));

function keys(o: unknown, prefix = ""): string[] {
  if (typeof o !== "object" || o === null) return [prefix];
  return Object.entries(o).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}
// Las variables entre llaves ({count}, {word}…) tienen que ser las mismas en todas las lenguas.
const vars = (s: unknown) =>
  typeof s === "string" ? [...new Set([...s.matchAll(/\{(\w+)(?:\}|,\s*(?:plural|select|selectordinal|number|date|time)\b)/g)].map((m) => m[1]))].sort().join(",") : "";

const SOLO_CASTELLANO = /^(Privacy\.sections|Legal\.\w+\.sections|Team)\./;
const es = read("es.json");
const esKeys = keys(es).filter((k) => !SOLO_CASTELLANO.test(k)).sort();
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));

test("hay 44 lenguas", () => assert.equal(files.length, 44));

for (const f of files) {
  test(`${f}: no falta ningún texto y las variables coinciden que es.json`, () => {
    const m = read(f);
    const k = keys(m).sort();
    assert.deepEqual(esKeys.filter((x) => !k.includes(x)), [], `faltan en ${f}`);
    const get = (o: Record<string, unknown>, p: string) => p.split(".").reduce<unknown>((a, b) => (a as Record<string, unknown>)?.[b], o);
    for (const p of esKeys) assert.equal(vars(get(m, p)), vars(get(es, p)), `variables distintas en ${f} → ${p}`);
  });
}
