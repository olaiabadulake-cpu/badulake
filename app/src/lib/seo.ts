import "server-only";
import type { Metadata } from "next";
import { locales } from "@/i18n/languages";
import { siteOrigin } from "@/lib/site-origin";

// Que la encuentren (Tarea 15.2, D-061). Páginas que sí deben salir en los buscadores: la
// portada y «Qué es un badulake», en cada una de las 44 lenguas. Los textos legales (solo en
// castellano) se indexan solo en castellano. Las fichas de los badulakes, la cuenta, el
// equipo, los enlaces compartidos y los QR no se indexan nunca (robots.ts).
export const PAGINAS_PUBLICAS = ["", "/que-es"] as const;
export const PAGINAS_LEGALES = ["/aviso-legal", "/condiciones", "/cookies", "/privacidad"] as const;

export const origen = () => siteOrigin();

// La misma página en todas las lenguas (hreflang), y «x-default» en castellano (D-007).
export function lenguasDe(ruta: string, locale: string): Metadata["alternates"] {
  return {
    canonical: `/${locale}${ruta}`,
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, `/${l}${ruta}`])),
      "x-default": `/es${ruta}`,
    },
  };
}

// Textos legales: solo existen en castellano, así que la versión buena es siempre /es.
export const soloCastellano = (ruta: string): Metadata["alternates"] => ({ canonical: `/es${ruta}` });
