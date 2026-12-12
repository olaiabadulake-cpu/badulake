import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LegalPage } from "../legal-page";
import { soloCastellano } from "@/lib/seo";

// BORRADOR para la Asesoría Jurídica de EITB (Tarea 12, docs/legal/).
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Legal.condiciones");
  // Solo en castellano: la versión que se indexa es /es (Tarea 15.2, D-061).
  return { title: `${t("title")} · Badulake`, alternates: soloCastellano("/condiciones") };
}

export default function Page() {
  return <LegalPage ns="Legal.condiciones" />;
}
