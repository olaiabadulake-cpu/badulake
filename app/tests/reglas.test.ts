// Reglas de cupo, lista de espera, fechas, inscripciones y cancelaciones (Tarea 19.1, D-063).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  CANCELACION_SIN_MINIMO_H, MARGEN_PARA_PUBLICAR_H, MINIMO_PARA_CONFIRMAR, PLAZAS_MAX, PLAZAS_MIN,
  avisarDelMinimo, debeCancelarseSola, decidirApunte, entranDeLaEspera, estadoVisible, horaDeMadrid,
  lleno, ordenDeEspera, personas, plazasLibres, puedeBorrarse, puedeCancelar, validarNuevo, type Yo,
} from "../src/lib/reglas.ts";

const H = 3600_000;
const ahora = new Date("2026-12-12T10:00:00Z");
const dentroDe = (h: number) => new Date(ahora.getTime() + h * H).toISOString();
const pub = (h = 72, plazas = 6) => ({ estado: "publicado", fecha_hora: dentroDe(h), plazas, oculto: false });
const nadie: Yo = { organizo: false, dentro: false, enEspera: false, suspendida: false };

test("cupo: quien organiza cuenta como una persona más", () => {
  assert.equal(personas(0), 1);
  assert.equal(plazasLibres({ plazas: 6 }, 0), 5);
  assert.equal(plazasLibres({ plazas: 6 }, 5), 0);
  assert.equal(plazasLibres({ plazas: 10 }, 10), 0); // nunca negativo (badulakes de antes de D-040)
  assert.equal(lleno({ plazas: 5 }, 4), true);
  assert.equal(lleno({ plazas: 5 }, 3), false);
});

test("apuntarse: plaza, lista de espera o por qué no", () => {
  assert.equal(decidirApunte(pub(), 0, nadie, ahora), "plaza");
  assert.equal(decidirApunte(pub(72, 6), 5, nadie, ahora), "espera");
  assert.equal(decidirApunte(pub(), 0, { ...nadie, organizo: true }, ahora), "organizadora");
  assert.equal(decidirApunte(pub(), 0, { ...nadie, dentro: true }, ahora), "ya_dentro");
  assert.equal(decidirApunte(pub(72, 6), 5, { ...nadie, enEspera: true }, ahora), "ya_en_espera");
  assert.equal(decidirApunte(pub(), 0, { ...nadie, suspendida: true }, ahora), "suspendida");
  assert.equal(decidirApunte({ ...pub(), estado: "borrador" }, 0, nadie, ahora), "no_disponible");
  assert.equal(decidirApunte({ ...pub(), estado: "cancelado" }, 0, nadie, ahora), "no_disponible");
  assert.equal(decidirApunte({ ...pub(), oculto: true }, 0, nadie, ahora), "no_disponible");
  assert.equal(decidirApunte(pub(0), 0, nadie, ahora), "no_disponible"); // empieza justo ahora
  assert.equal(decidirApunte(pub(-1), 0, nadie, ahora), "no_disponible");
  // Hasta el último momento antes de empezar se puede apuntar (aunque se cancele luego si no llegan).
  assert.equal(decidirApunte(pub(0.01), 0, nadie, ahora), "plaza");
});

test("estado que se enseña: confirmado con 5 personas, terminado 2 horas después", () => {
  assert.equal(estadoVisible(pub(), 3, ahora), "publicado"); // 4 personas
  assert.equal(estadoVisible(pub(), 4, ahora), "confirmado"); // 5 con quien organiza
  assert.equal(estadoVisible({ ...pub(), estado: "borrador" }, 9, ahora), "borrador");
  assert.equal(estadoVisible({ ...pub(), estado: "cancelado" }, 9, ahora), "cancelado");
  assert.equal(estadoVisible(pub(-1.99), 4, ahora), "confirmado");
  assert.equal(estadoVisible(pub(-2), 4, ahora), "terminado");
});

test("cancelación automática: a 24 horas o menos y sin llegar a 5", () => {
  assert.equal(debeCancelarseSola(pub(24), 3, ahora), true);
  assert.equal(debeCancelarseSola(pub(24.01), 3, ahora), false);
  assert.equal(debeCancelarseSola(pub(5), 4, ahora), false); // ya son 5
  assert.equal(debeCancelarseSola(pub(-1), 0, ahora), false); // ya empezó
  assert.equal(debeCancelarseSola({ ...pub(5), estado: "borrador" }, 0, ahora), false);
  // El aviso «si no llegan a 5…» solo mientras aún no ha pasado la comprobación.
  assert.equal(avisarDelMinimo(pub(30), 2, ahora), true);
  assert.equal(avisarDelMinimo(pub(20), 2, ahora), false);
  assert.equal(avisarDelMinimo(pub(30), 4, ahora), false);
});

test("cancelar y borrarse: solo antes de empezar; cancelar, solo quien organiza", () => {
  assert.equal(puedeCancelar(pub(), true, ahora), true);
  assert.equal(puedeCancelar(pub(), false, ahora), false);
  assert.equal(puedeCancelar(pub(-1), true, ahora), false);
  assert.equal(puedeCancelar({ ...pub(), estado: "borrador" }, true, ahora), false);
  assert.equal(puedeCancelar({ ...pub(), estado: "cancelado" }, true, ahora), false);
  assert.equal(puedeBorrarse(pub(), ahora), true);
  assert.equal(puedeBorrarse(pub(-1), ahora), false);
});

test("lista de espera: por orden de llegada, sin las cuentas suspendidas", () => {
  const lista = [
    { persona: "c", creada_en: "2026-12-12T10:00:02Z" },
    { persona: "b", creada_en: "2026-12-12T10:00:01Z" },
    { persona: "a", creada_en: "2026-12-12T10:00:01Z" },
    { persona: "s", creada_en: "2026-12-12T09:00:00Z", suspendida: true },
  ];
  assert.deepEqual(ordenDeEspera(lista).map((e) => e.persona), ["a", "b", "c"]);
  assert.equal(entranDeLaEspera(pub(72, 6), 4, 3, ahora), 1); // queda 1 plaza
  assert.equal(entranDeLaEspera(pub(72, 6), 2, 1, ahora), 1); // solo hay 1 esperando
  assert.equal(entranDeLaEspera(pub(-1, 6), 2, 3, ahora), 0); // ya empezó
});

test("fechas: la hora del formulario es la de Madrid, con su horario de verano y de invierno", () => {
  assert.equal(horaDeMadrid("2026-12-20T18:00")?.toISOString(), "2026-12-20T17:00:00.000Z"); // invierno, +1
  assert.equal(horaDeMadrid("2027-07-20T18:00")?.toISOString(), "2027-07-20T16:00:00.000Z"); // verano, +2
  assert.equal(horaDeMadrid("2027-03-28T03:30")?.toISOString(), "2027-03-28T01:30:00.000Z"); // día del cambio
  assert.equal(horaDeMadrid("2026-02-30T18:00"), null);
  assert.equal(horaDeMadrid("2026-12-20 18:00"), null);
  assert.equal(horaDeMadrid("2026-12-20T24:00"), null);
});

test("crear: de 5 a 10 plazas y 48 horas de margen exactas", () => {
  const bien = { neighborhood: "Casco Viejo", city: "Bilbao", province: "Bizkaia", description: "Ropa", address: "Calle 1", seats: "6", date: "2026-12-14T11:01" };
  // ahora = 12/12 11:00 en Madrid; 48 h después son las 11:00 del 14.
  assert.deepEqual(validarNuevo(bien, ahora).errores, []);
  assert.deepEqual(validarNuevo({ ...bien, date: "2026-12-14T11:00" }, ahora).errores, ["date"]);
  assert.deepEqual(validarNuevo({ ...bien, seats: "4" }, ahora).errores, ["seats"]);
  assert.deepEqual(validarNuevo({ ...bien, seats: "11" }, ahora).errores, ["seats"]);
  assert.deepEqual(validarNuevo({ ...bien, seats: "5.5" }, ahora).errores, ["seats"]);
  assert.deepEqual(validarNuevo({ ...bien, neighborhood: "x", address: "" }, ahora).errores, ["neighborhood", "address"]);
  // Tacos e insultos (Tarea 12.1, D-066): el campo se marca aparte, con su propio mensaje.
  assert.deepEqual(validarNuevo({ ...bien, description: "Traed ropa, que esto es una mierda" }, ahora).ofensivos, ["description"]);
  assert.deepEqual(validarNuevo(bien, ahora).ofensivos, []);
});

// Lo que la base de datos también comprueba tiene que ser lo mismo que aquí. Si alguien cambia un
// número en un sitio y no en el otro, esta prueba lo dice.
test("la base de datos usa los mismos números que las reglas", () => {
  const sql = (f: string) => readFileSync(new URL(`../../supabase/${f}`, import.meta.url), "utf8");
  assert.match(sql("badulakes.sql"), new RegExp(`check \\(plazas between ${PLAZAS_MIN} and ${PLAZAS_MAX}\\)`));
  // 48 horas para crear y para publicar.
  assert.match(sql("cupo.sql"), new RegExp(`new\\.fecha_hora <= now\\(\\) \\+ interval '${MARGEN_PARA_PUBLICAR_H} hours'`));
  assert.match(sql("haber_ido.sql"), new RegExp(`fecha_hora > now\\(\\) \\+ interval '${MARGEN_PARA_PUBLICAR_H} hours'`));
  // Cancelación automática (la última versión, plazas_organizadora.sql): 24 horas y 5 personas.
  const auto = sql("plazas_organizadora.sql");
  assert.match(auto, new RegExp(`fecha_hora <= now\\(\\) \\+ interval '${CANCELACION_SIN_MINIMO_H} hours'`));
  assert.match(auto, new RegExp(`\\+ 1 < ${MINIMO_PARA_CONFIRMAR} then`));
  // El candado y la lista de espera: plazas libres = plazas - 1 (quien organiza) - apuntadas.
  const candado = sql("logica-al-codigo.sql");
  assert.match(candado, /if ocupadas >= total - 1 then/);
  assert.match(candado, /if ocupadas < total - 1 then/);
  assert.match(auto, /libres := b\.plazas - 1 - \(select count\(\*\) from public\.inscripciones/);
});
