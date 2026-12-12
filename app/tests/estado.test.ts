// Pruebas pequeñas de la lógica que no necesita base de datos (Tarea 22.1, D-055).
import { test } from "node:test";
import assert from "node:assert/strict";
import { DURATION_MS, isFinished } from "../src/lib/badulake-estado.ts";
import { PROVINCIAS, nearestProvincia, normalize } from "../src/lib/provincias.ts";

test("un badulake termina 2 horas después de empezar", () => {
  const empieza = "2026-12-20T17:00:00Z";
  assert.equal(DURATION_MS, 2 * 3600_000);
  assert.equal(isFinished(empieza, new Date("2026-12-20T18:59:59Z")), false);
  assert.equal(isFinished(empieza, new Date("2026-12-20T19:00:00Z")), true);
});

test("buscar provincia sin acentos ni mayúsculas", () => {
  assert.equal(normalize("  Álava "), normalize("alava"));
  assert.equal(PROVINCIAS.length >= 50, true);
});

test("«Cerca de mí» encuentra la provincia más cercana", () => {
  // Sant Boi de Llobregat → Barcelona; Bilbao → Bizkaia.
  assert.match(nearestProvincia(41.343, 2.036).names.join(" "), /Barcelona/);
  assert.match(nearestProvincia(43.263, -2.935).names.join(" "), /Bizkaia|Vizcaya/);
});
