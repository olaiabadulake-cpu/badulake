import { Roboto, Unbounded } from "next/font/google";
import type { Metadata } from "next";
import es from "../../messages/es.json";
import eu from "../../messages/eu.json";
import "./globals.css";

// 404 de una dirección que no existe en ninguna lengua (por ejemplo, /algo-raro).
// No sabe la lengua de la persona, así que va en castellano y euskera. Los textos salen de las
// traducciones, como todos (Tarea 11.2, D-068): si cambian allí, cambian aquí.
const roboto = Roboto({ variable: "--font-roboto", subsets: ["latin"] });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"] });

export const metadata: Metadata = { title: "Badulake · 404" };

export default function GlobalNotFound() {
  return (
    <html lang="es" className={`${roboto.variable} ${unbounded.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <main className="pagina items-start">
          <h1 className="titulo-1">
            <span lang="es">{es.NotFound.title}</span>
            <br />
            <span lang="eu">{eu.NotFound.title}</span>
          </h1>
          <p className="text-lg">
            <span lang="es">{es.NotFound.text}</span>{" "}
            <span lang="eu">{eu.NotFound.text}</span>
          </p>
          {/* Sin idioma ni rutas de Next.js a las que enlazar: enlace normal a la portada. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="boton">
            <span lang="es">{es.NotFound.home}</span>&nbsp;·&nbsp;<span lang="eu">{eu.NotFound.home}</span>
          </a>
        </main>
      </body>
    </html>
  );
}
