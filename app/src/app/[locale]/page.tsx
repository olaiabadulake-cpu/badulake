import { getLocale, getTranslations } from "next-intl/server";
import { waitlistOpen } from "@/lib/waitlist";
import { Suspense } from "react";
import { accountsOpen, getCurrentUser } from "@/lib/supabase/server";
import { contentLang } from "@/i18n/content-lang";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/languages";
import { Pegatina, Wordmark } from "./logo";
import { WaitlistForm } from "./waitlist-form";
import { WhatIs } from "./what-is";
import { getImpacto } from "@/lib/impacto";
import type { Metadata } from "next";
import { lenguasDe, origen } from "@/lib/seo";

// Que la encuentren (Tarea 15.2, D-061): la portada en cada lengua, con sus versiones en las demás.
export async function generateMetadata(): Promise<Metadata> {
  return { alternates: lenguasDe("", await getLocale()) };
}

// Datos estructurados para los buscadores (schema.org): qué es esta web, en qué lengua y de qué trata.
async function DatosEstructurados() {
  const meta = await getTranslations("Meta");
  const locale = await getLocale();
  const datos = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Badulake",
    url: `${origen()}/${locale}`,
    inLanguage: locale,
    description: meta("description"),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, "\\u003c") }} />;
}

export default async function Home({ searchParams }: PageProps<"/[locale]">) {
  const t = await getTranslations("Home");
  const nav = await getTranslations("Nav");
  const locale = await getLocale();

  return (
    <>
    <DatosEstructurados />
    {/* Portada (Tarea 14.2, D-056): una sola idea y un solo botón arriba; lo demás, más abajo. */}
    <div className="pagina !gap-7 !pb-10">
      {accountsOpen && (
        <Suspense fallback={null}>
          <Notice searchParams={searchParams} />
        </Suspense>
      )}

      <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-[1fr_auto]">
        <header className="flex flex-col gap-5 pt-2">
          <h1 className="flex flex-col items-start gap-3">
            <span className="titulo-1 !normal-case !text-[2rem] !leading-[1.05] min-[400px]:!text-[2.4rem] sm:!text-[2.75rem]">
              <span className="block">{t("heroSobra")}</span>
              <span className="block">{t("heroFalta")}</span>
            </span>
            {/* Con la letra muy grande, la palabra puede partirse antes que salirse de la pantalla (Tarea 8.5). */}
            <span className="max-w-full text-3xl [overflow-wrap:anywhere] min-[400px]:text-4xl sm:text-5xl"><Wordmark /></span>
          </h1>
          <p className="max-w-[30ch] text-xl font-medium sm:text-2xl">{t("tagline")}</p>
        </header>
        {/* Pegatinas: solo decoración, en su propia columna y nunca encima del texto. */}
        <div aria-hidden className="hidden w-40 flex-col items-center gap-2 sm:flex">
          <Pegatina name="tote" className="!static w-28 -rotate-12" />
          <Pegatina name="star" className="!static w-20 rotate-12" />
        </div>
      </div>

      <Suspense fallback={<StartButton href={waitlistOpen ? "#lista-espera" : "#que-es"} text={waitlistOpen ? t("ctaWaitlist") : nav("whatIs")} />}>
        <Start />
      </Suspense>

      <FotoPortada />
    </div>

    {/* Cinta con las ideas clave (decoración: el texto de verdad está debajo, en «Qué es un badulake»). */}
    <Tape />

    <div className="pagina !gap-10 sm:!pb-16">
      <Suspense fallback={null}>
        <Impact />
      </Suspense>

      <WhatIs />

      <section id="lista-espera" className="sobre-papel scroll-mt-4 rounded-3xl border-4 border-white bg-lima p-5 sm:p-8">
        <p className="text-lg font-medium">{waitlistOpen ? t("coming") : t("comingSoon")}</p>
        {waitlistOpen && (
          <div className="mt-6">
            <WaitlistForm defaultLanguage={locale as Locale} />
          </div>
        )}
      </section>
    </div>
    </>
  );
}

// Cinta rosa con «Gratis · Sin dinero · De 5 a 10 personas · Solo mayores de 18», con los textos que ya existen.
async function Tape() {
  const t = await getTranslations("WhatIs");
  const items = (["free", "noMoney", "people", "adults"] as const).map((k) => t(k));
  const row = [...items, ...items].map((x, i) => <span key={i}>{x} ★</span>);
  return (
    <div aria-hidden lang={await contentLang()} className="overflow-hidden py-3">
      <div className="cinta"><div>{row}{row}</div></div>
    </div>
  );
}

// Aviso al volver a la portada (por ahora, solo al salir de la cuenta).
async function Notice({ searchParams }: Pick<PageProps<"/[locale]">, "searchParams">) {
  const { aviso } = await searchParams;
  if (aviso !== "salida" && aviso !== "borrada") return null;
  const t = await getTranslations("Account.notices");
  return <p role="status" lang={await contentLang()} className="aviso">{t(aviso)}</p>;
}

// El único botón de arriba (Tarea 14.2). Con las cuentas abiertas: crear cuenta o, con sesión, ir a los badulakes.
// Con las cuentas cerradas (web real hasta el lanzamiento, D-019): apuntarse a la lista de espera o, si aún no está
// abierta, bajar a «Qué es un badulake».
async function Start() {
  const t = await getTranslations("Nav");
  const h = await getTranslations("Home");
  if (!accountsOpen) {
    return waitlistOpen
      ? <StartButton href="#lista-espera" text={h("ctaWaitlist")} />
      : <StartButton href="#que-es" text={t("whatIs")} />;
  }
  const user = await getCurrentUser();
  return user
    ? <StartButton href="/badulakes" text={t("badulakes")} link />
    : <StartButton href="/registro" text={t("signUp")} link />;
}

function StartButton({ href, text, link = false }: { href: string; text: string; link?: boolean }) {
  return link
    ? <Link href={href} className="boton !text-xl sm:self-start sm:!px-10">{text}</Link>
    : <a href={href} className="boton !text-xl sm:self-start sm:!px-10">{text}</a>;
}

// Hueco para una foto de un badulake de verdad (Tarea 14.2, D-056). Todavía no hay fotos con derechos de imagen,
// así que no sale nada. Cuando las haya: poner la foto en public/fotos/, rellenar FOTO y un texto alternativo
// que diga qué se ve. Nunca fotos de stock ni imágenes de IA que parezcan reales (normas de fotos, Tarea 12.1).
const FOTO: { src: string; alt: string; width: number; height: number } | null = null;
function FotoPortada() {
  if (!FOTO) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={FOTO.src} alt={FOTO.alt} width={FOTO.width} height={FOTO.height} className="h-auto w-full rounded-3xl border-4 border-white" />
  );
}

// Contador de impacto (Tarea 15.1, D-047): solo sale cuando ya hay algo que contar.
async function Impact() {
  const data = await getImpacto();
  if (!data || data.objetos === 0) return null;
  const t = await getTranslations("Home");
  const fmt = new Intl.NumberFormat(await contentLang());
  return (
    <section aria-labelledby="impacto" lang={await contentLang()} className="flex flex-col gap-3">
      <h2 id="impacto" className="titulo-3">{t("impactTitle")}</h2>
      <dl className="grid grid-cols-2 gap-3">
        <div className="tarjeta !gap-1">
          <dt className="ayuda">{t("impactObjects")}</dt>
          <dd className="font-display text-4xl font-bold">{fmt.format(data.objetos)}</dd>
        </div>
        <div className="tarjeta !gap-1">
          <dt className="ayuda">{t("impactBadulakes")}</dt>
          <dd className="font-display text-4xl font-bold">{fmt.format(data.badulakes)}</dd>
        </div>
      </dl>
    </section>
  );
}
