import type { MetadataRoute } from "next";
import { copiaDePruebas } from "@/lib/pruebas";
import { origen } from "@/lib/seo";

// robots.txt (Tarea 15.2, D-061). La copia de pruebas no sale en ningún buscador (D-035).
// En la real: sí la portada, «Qué es» y los textos legales; nunca las fichas de los badulakes
// (llevan la zona y la hora de una quedada en una casa), la cuenta, el equipo, los enlaces
// compartidos ni las páginas de los códigos QR.
export default function robots(): MetadataRoute.Robots {
  if (copiaDePruebas) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/", "/*/badulakes", "/*/vista/", "/*/cuenta", "/*/equipo", "/*/hola",
        "/*/confirmar-edad", "/*/nueva-contrasena", "/*/olvidada",
      ],
    },
    sitemap: `${origen()}/sitemap.xml`,
  };
}
