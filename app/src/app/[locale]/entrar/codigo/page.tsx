import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { contentLang } from "@/i18n/content-lang";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { accountsOpen, codeIsPending, getCurrentUser } from "@/lib/supabase/server";
import { CodeForm } from "./code-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Account");
  return { title: `${t("codeTitle")} · Badulake`, robots: { index: false } };
}

// Segundo paso al entrar, para quien tiene activada la verificación en dos pasos (Tarea 8.5, D-065).
export default async function EnterCode() {
  if (!accountsOpen) notFound();
  const t = await getTranslations("Account");
  return (
    <div lang={await contentLang()} className="pagina">
      <h1 className="titulo-1">{t("codeTitle")}</h1>
      <Suspense fallback={<p>{t("loading")}</p>}>
        <Gate />
      </Suspense>
    </div>
  );
}

async function Gate() {
  const locale = await getLocale();
  if (!(await codeIsPending())) {
    redirect({ href: (await getCurrentUser()) ? "/badulakes" : "/entrar?aviso=cuenta", locale });
  }
  const t = await getTranslations("Account");
  return (
    <>
      <p className="text-lg">{t("codeIntro")}</p>
      <CodeForm />
    </>
  );
}
