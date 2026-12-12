import type { MetadataRoute } from "next";
import { locales } from "@/i18n/languages";
import { copiaDePruebas } from "@/lib/pruebas";
import { origen, PAGINAS_PUBLICAS, PAGINAS_LEGALES } from "@/lib/seo";

// sitemap.xml (Tarea 15.2, D-061): la portada y «Qué es» en las 44 lenguas, cada una con sus
// versiones en las demás (hreflang), y los textos legales en castellano. Vacío en la copia.
export default function sitemap(): MetadataRoute.Sitemap {
  if (copiaDePruebas) return [];
  const o = origen();
  const publicas = PAGINAS_PUBLICAS.flatMap((ruta) =>
    locales.map((l) => ({
      url: `${o}/${l}${ruta}`,
      changeFrequency: "weekly" as const,
      priority: ruta === "" ? 1 : 0.8,
      alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${o}/${x}${ruta}`])) },
    })),
  );
  const legales = PAGINAS_LEGALES.map((ruta) => ({ url: `${o}/es${ruta}`, changeFrequency: "monthly" as const, priority: 0.2 }));
  return [...publicas, ...legales];
}
