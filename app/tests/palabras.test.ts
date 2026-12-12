// Filtro de tacos e insultos (Tarea 12.1, D-066).
import { test } from "node:test";
import assert from "node:assert/strict";
import { esOfensivo } from "../src/lib/palabras.ts";

test("detecta tacos e insultos en las lenguas principales", () => {
  for (const t of [
    "Traed ropa, que esto es una mierda", "Sois unos GILIPOLLAS", "joder qué frío", "puta vida",
    "Hijo de puta", "me cago en todo", "Zer putakumea!", "Quin cabró", "Merda de temps", "Que carallo",
    "What the fuck", "bunch of idiots and morons", "Putain de temps", "Che cazzo", "So ein Arschloch",
  ]) assert.equal(esOfensivo(t), true, t);
});

test("aunque se disfrace: tildes, letras alargadas, cifras y letras sueltas", () => {
  for (const t of ["mieeeerda", "m1erd4", "p u t a", "p.u.t.a", "Gilipóllas", "CABRÓN"]) assert.equal(esOfensivo(t), true, t);
});

test("no confunde palabras normales", () => {
  for (const t of [
    "Disputa, computadora e imputado", "Un cazo y una sartén", "Cono de tráfico", "Calle Coño? no: calle Conde",
    "Traigo ropa de mi perra y un abrigo retrasado", "Barrio de la Puerta del Sol", "Café con leche",
    "Bilbao, Bizkaia", "Gràcia, Barcelona", "Mendebaldea, Iruñea", "Vamos a hacer un badulake genial",
    "Capullos de rosa y una mariquita", "Troia, Setúbal", "Hostiako ondo pasatuko dugu",
  ]) assert.equal(esOfensivo(t), t === "Calle Coño? no: calle Conde", t);
});
