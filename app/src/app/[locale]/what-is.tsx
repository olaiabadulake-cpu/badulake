import { getTranslations } from "next-intl/server";
import { contentLang } from "@/i18n/content-lang";

// «Qué es un badulake»: en la portada (como sección) y en /que-es (como página).
export async function WhatIs({ asPage = false }: { asPage?: boolean }) {
  const t = await getTranslations("WhatIs");
  const Title = asPage ? "h1" : "h2";
  const Sub = asPage ? "h2" : "h3";
  const steps = ["step1", "step2", "step3", "step4"] as const;
  const facts = ["free", "noMoney", "people", "adults"] as const;

  return (
    <section lang={await contentLang()} aria-labelledby="que-es" className="flex flex-col gap-5">
      <Title id="que-es" className="titulo-1">{t("title")}</Title>
      <p className="text-lg">{t("intro")}</p>

      <Sub className="titulo-3">{t("factsTitle")}</Sub>
      {/* Tarea 14.2: una lista normal con marcas, no pastillas que parezcan botones. */}
      <ul className="grid gap-x-6 gap-y-2 text-lg sm:grid-cols-2">
        {facts.map((k) => (
          <li key={k} className="flex items-start gap-2">
            <svg aria-hidden viewBox="0 0 24 24" className="mt-1 size-5 shrink-0 text-lima" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5" /></svg>
            <span>{t(k)}</span>
          </li>
        ))}
      </ul>

      <Sub className="titulo-3">{t("howTitle")}</Sub>
      <ol className="flex flex-col gap-3 text-lg">
        {steps.map((k, i) => (
          <li key={k} className="flex gap-3">
            <span aria-hidden className="numero-paso">
              {i + 1}
            </span>
            <span className="pt-0.5">{t(k)}</span>
          </li>
        ))}
      </ol>
      <p className="text-lg">{t("organize")}</p>
    </section>
  );
}
