// Reglas de Badulake (Tarea 19.1, D-063): cupo, lista de espera, fechas, inscripciones y
// cancelaciones. Aquí se DECIDE; las pantallas solo enseñan y las acciones solo llaman.
// La base de datos guarda las reglas de seguridad (quién puede escribir qué) y el último candado
// del cupo (supabase/logica-al-codigo.sql). Los números que también usa la base de datos (48 h,
// 24 h, mínimo 5, de 5 a 10 plazas) los vigila tests/reglas.test.ts para que no se separen.
// Sin base de datos ni nada del servidor: se prueba con `npm test`.

import { esOfensivo } from "./palabras.ts";

export const PLAZAS_MIN = 5; // total de personas, contando a quien organiza (D-040)
export const PLAZAS_MAX = 10;
export const MINIMO_PARA_CONFIRMAR = 5; // personas, contando a quien organiza (D-032, D-040)
export const MARGEN_PARA_PUBLICAR_H = 48; // hace falta tiempo para juntar a 5 (D-032)
export const CANCELACION_SIN_MINIMO_H = 24; // a 24 h o menos, si no hay 5, se cancela sola (D-032)
export const DURACION_H = 2; // lo que dura en el calendario; luego está «terminado» (Tarea 6.1)

const H = 3600_000;

export type Estado = "borrador" | "publicado" | "cancelado";
export type EstadoVisible = "borrador" | "publicado" | "confirmado" | "cancelado" | "terminado";

export type Badulake = {
  estado: Estado | string;
  fecha_hora: string | Date;
  plazas: number; // total, con quien organiza
  oculto?: boolean;
};

const ms = (f: string | Date) => (typeof f === "string" ? new Date(f).getTime() : f.getTime());

// ── Personas y plazas ──────────────────────────────────────────────────────────────────────────
// «apuntadas» = inscripciones; quien organiza es una persona más y no se apunta (D-040).
export const personas = (apuntadas: number) => apuntadas + 1;
export const plazasLibres = (b: Pick<Badulake, "plazas">, apuntadas: number) =>
  Math.max(0, b.plazas - personas(apuntadas));
export const lleno = (b: Pick<Badulake, "plazas">, apuntadas: number) => plazasLibres(b, apuntadas) === 0;

// ── Fechas ─────────────────────────────────────────────────────────────────────────────────────
export const haEmpezado = (b: Pick<Badulake, "fecha_hora">, ahora: Date) => ms(b.fecha_hora) <= ahora.getTime();
export const haTerminado = (b: Pick<Badulake, "fecha_hora">, ahora: Date) =>
  ms(b.fecha_hora) + DURACION_H * H <= ahora.getTime();
export const enUltimas24h = (b: Pick<Badulake, "fecha_hora">, ahora: Date) =>
  ms(b.fecha_hora) - ahora.getTime() <= CANCELACION_SIN_MINIMO_H * H;
// Se puede publicar (o crear ya publicado) con 48 horas de margen como mínimo.
export const fechaPublicable = (fecha: Date, ahora: Date) =>
  fecha.getTime() > ahora.getTime() + MARGEN_PARA_PUBLICAR_H * H;

// La fecha del formulario es la hora de Madrid («2026-12-20T18:00»). Devuelve el instante exacto,
// con su horario de verano o de invierno, o null si no es una fecha válida.
export function horaDeMadrid(local: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local);
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const comoUtc = Date.UTC(y, mo - 1, d, h, mi);
  const check = new Date(comoUtc);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d || h > 23 || mi > 59) return null;
  // Diferencia de Madrid con UTC en ese momento (1 h en invierno, 2 h en verano). Se calcula dos
  // veces por si el cambio de hora cae justo entre medias.
  const desfase = (t: number) => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Madrid", hourCycle: "h23",
        year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
      }).formatToParts(new Date(t)).map((x) => [x.type, x.value]),
    );
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - t;
  };
  let t = comoUtc - desfase(comoUtc);
  t = comoUtc - desfase(t);
  return new Date(t);
}

// ── Estado que se enseña ───────────────────────────────────────────────────────────────────────
// «Confirmado» y «terminado» no se guardan: se calculan (D-032, Tarea 6.1). Así nunca se quedan
// desfasados si alguien se borra.
export function estadoVisible(b: Badulake, apuntadas: number, ahora: Date): EstadoVisible {
  if (b.estado === "cancelado") return "cancelado";
  if (b.estado !== "publicado") return "borrador";
  if (haTerminado(b, ahora)) return "terminado";
  return personas(apuntadas) >= MINIMO_PARA_CONFIRMAR ? "confirmado" : "publicado";
}

// Se cancela sola: publicada, sin empezar, a 24 h o menos y sin llegar a 5 personas. La que lo
// ejecuta es la tarea programada de la base de datos (cada 10 minutos), con estos mismos números.
export const debeCancelarseSola = (b: Badulake, apuntadas: number, ahora: Date) =>
  b.estado === "publicado" && !haEmpezado(b, ahora) && enUltimas24h(b, ahora) &&
  personas(apuntadas) < MINIMO_PARA_CONFIRMAR;

// Aviso «si no llegan a 5, se cancelará»: solo mientras aún puede pasar (antes de las últimas 24 h).
export const avisarDelMinimo = (b: Badulake, apuntadas: number, ahora: Date) =>
  b.estado === "publicado" && !enUltimas24h(b, ahora) && personas(apuntadas) < MINIMO_PARA_CONFIRMAR;

// ── Apuntarse ──────────────────────────────────────────────────────────────────────────────────
export type Yo = {
  organizo: boolean; // es mi badulake
  dentro: boolean; // ya estoy apuntada
  enEspera: boolean; // ya estoy en su lista de espera
  suspendida: boolean;
};

// Qué pasa si pulso «Apuntarme»:
//   'plaza'          → hay sitio: se me apunta
//   'espera'         → no hay sitio: voy a la lista de espera
//   'ya_dentro' / 'ya_en_espera' → no cambia nada
//   'organizadora' / 'suspendida' / 'no_disponible' (borrador, cancelado, oculto o ya empezado)
export type Apunte = "plaza" | "espera" | "ya_dentro" | "ya_en_espera" | "organizadora" | "suspendida" | "no_disponible";

export function decidirApunte(b: Badulake, apuntadas: number, yo: Yo, ahora: Date): Apunte {
  if (yo.suspendida) return "suspendida";
  if (b.estado !== "publicado" || b.oculto || haEmpezado(b, ahora)) return "no_disponible";
  if (yo.organizo) return "organizadora";
  if (yo.dentro) return "ya_dentro";
  if (yo.enEspera) return "ya_en_espera";
  return lleno(b, apuntadas) ? "espera" : "plaza";
}

// Borrarse (de la lista o de la lista de espera): siempre que no haya empezado.
export const puedeBorrarse = (b: Badulake, ahora: Date) => b.estado === "publicado" && !haEmpezado(b, ahora);

// Quien organiza cancela el suyo: publicado y sin empezar.
export const puedeCancelar = (b: Badulake, organizo: boolean, ahora: Date) =>
  organizo && b.estado === "publicado" && !haEmpezado(b, ahora);

// Orden de la lista de espera: quien llegó antes; a la misma hora exacta, desempata el número de
// cuenta (igual que la base de datos). Las cuentas suspendidas no cuentan: nunca van a entrar.
export type EnEspera = { persona: string; creada_en: string; suspendida?: boolean };
export function ordenDeEspera(lista: EnEspera[]): EnEspera[] {
  return lista
    .filter((e) => !e.suspendida)
    .sort((a, b) => ms(a.creada_en) - ms(b.creada_en) || (a.persona < b.persona ? -1 : a.persona > b.persona ? 1 : 0));
}

// Cuántas de la lista entran cuando se libera sitio (la base de datos lo hace en la misma
// operación en que alguien se borra, con el badulake bloqueado).
export const entranDeLaEspera = (b: Badulake, apuntadas: number, enEspera: number, ahora: Date) =>
  b.estado === "publicado" && !b.oculto && !haEmpezado(b, ahora) ? Math.min(enEspera, plazasLibres(b, apuntadas)) : 0;

// ── Crear ──────────────────────────────────────────────────────────────────────────────────────
export type Campo = "neighborhood" | "city" | "province" | "description" | "date" | "address" | "seats";
export type NuevoBadulake = Record<Campo, string>;

// Comprueba el formulario de «Crear badulake». Devuelve los campos que fallan (vacío = todo bien)
// y la fecha exacta.
export function validarNuevo(
  v: NuevoBadulake,
  ahora: Date,
): { errores: Campo[]; ofensivos: Campo[]; fecha: Date | null } {
  const errores: Campo[] = [];
  const largo = (s: string, min: number, max: number) => s.length >= min && s.length <= max;
  // El título lo forma la base de datos con el lugar (Tarea 5.1, D-037): barrio, ciudad y provincia.
  if (!largo(v.neighborhood, 2, 40)) errores.push("neighborhood");
  if (!largo(v.city, 2, 40)) errores.push("city");
  if (!largo(v.province, 2, 30)) errores.push("province");
  if (!largo(v.description, 1, 500)) errores.push("description");
  if (!largo(v.address, 3, 200)) errores.push("address");
  const plazas = Number(v.seats);
  if (!Number.isInteger(plazas) || plazas < PLAZAS_MIN || plazas > PLAZAS_MAX) errores.push("seats");
  const fecha = horaDeMadrid(v.date);
  if (!fecha || !fechaPublicable(fecha, ahora)) errores.push("date");
  // Sin tacos ni insultos en lo que se publica (Tarea 12.1, D-066).
  const textos: Campo[] = ["neighborhood", "city", "province", "description", "address"];
  const ofensivos = textos.filter((c) => !errores.includes(c) && esOfensivo(v[c]));
  return { errores, ofensivos, fecha };
}
