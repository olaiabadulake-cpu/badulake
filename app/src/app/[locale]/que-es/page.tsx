import type { Metadata } from "next";
import { contentLang } from "@/i18n/content-lang";
import { getLocale, getTranslations } from "next-intl/server";
import { lenguasDe } from "@/lib/seo";
import { WhatIs } from "../what-is";

// Pública también en producción: explica qué es un badulake sin necesidad de cuenta.
export async function generateMetadata(): Promise<Metadata> {
  const meta = await getTranslations("Meta");
  const title = `${meta("whatIsTitle")} · Badulake`;
  const description = meta("whatIsDescription");
  return {
    title, description,
    openGraph: { title, description },
    // Que la encuentren (Tarea 15.2, D-061): la misma página en las 44 lenguas.
    alternates: lenguasDe("/que-es", await getLocale()),
  };
}

export default async function WhatIsPage() {
  return (
    <div lang={await contentLang()} className="pagina">
      <WhatIs asPage />
    </div>
  );
}
