import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { contentLang } from "@/i18n/content-lang";
import { Link } from "@/i18n/navigation";
import { accountsOpen, getCurrentUser } from "@/lib/supabase/server";
import { LanguageSwitch, LanguageSwitchFallback } from "./language-switch";
import { LogoB } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLink, PlainNavLink } from "./nav-link";
import { signOut } from "./cuenta/actions";

// El mismo menú en todas las páginas (docs/recorridos.md). Solo cambia según haya o no sesión.
// Mientras las cuentas estén cerradas en producción, solo enseña «Qué es un badulake» (D-019).
// Tarea 14.2 (D-056): una «B» pequeña para volver al inicio; en el ordenador los enlaces en línea y en el móvil
// un botón «Menú» que los despliega. Todo lo que se pulsa mide al menos 44 × 44 px.
export async function SiteHeader() {
  const t = await getTranslations("Nav");
  const f = await getTranslations("Footer");
  const languageLabels = {
    label: f("language"), search: f("languageSearch"), none: f("languageNone"),
    suggest: f("languageSuggest"), dismiss: f("languageDismiss"),
  };
  const links = (inMenu: boolean) => (
    <Suspense fallback={<li><PlainNavLink href="/que-es" inMenu={inMenu}>{t("whatIs")}</PlainNavLink></li>}>
      {accountsOpen ? <SessionLinks inMenu={inMenu} /> : <li><NavLink href="/que-es" inMenu={inMenu}>{t("whatIs")}</NavLink></li>}
    </Suspense>
  );

  return (
    <header lang={await contentLang()}>
      <div className="relative mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-8">
        <Link href="/" aria-label={t("home")} className="rounded-full">
          <LogoB />
        </Link>
        <nav aria-label={t("label")} className="hidden flex-1 sm:block">
          <ul className="flex flex-wrap gap-x-1 font-semibold">{links(false)}</ul>
        </nav>
        <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2 sm:ml-0">
          <Suspense fallback={<LanguageSwitchFallback labels={languageLabels} />}>
            <LanguageSwitch labels={languageLabels} />
          </Suspense>
          <MobileMenu label={t("menu")} navLabel={t("label")}>
            {/* Tarea 11.2: en el móvil, el inicio siempre a mano además de la «B». */}
            <li>
              <Suspense fallback={<PlainNavLink href="/" inMenu>{t("homeLink")}</PlainNavLink>}>
                <NavLink href="/" inMenu>{t("homeLink")}</NavLink>
              </Suspense>
            </li>
            {links(true)}
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}

async function SessionLinks({ inMenu }: { inMenu: boolean }) {
  const t = await getTranslations("Nav");
  const a = await getTranslations("Account");
  const locale = await getLocale();
  const user = await getCurrentUser();
  const item = (href: string, text: string) => <li><NavLink href={href} inMenu={inMenu}>{text}</NavLink></li>;
  if (!user) {
    return <>{item("/que-es", t("whatIs"))}{item("/entrar", t("signIn"))}{item("/registro", t("signUp"))}</>;
  }
  return (
    <>
      {item("/badulakes", t("badulakes"))}
      {item("/badulakes/nuevo", t("create"))}
      {item("/que-es", t("whatIs"))}
      {item("/cuenta", t("account"))}
      {/* Tarea 11.2: «Salir» siempre a mano, no solo dentro de «Tu cuenta». */}
      <li>
        <form action={signOut}>
          <input type="hidden" name="locale" value={locale} />
          <button type="submit" className={inMenu
            ? "flex min-h-11 w-full items-center rounded-xl px-3 text-left font-semibold hover:bg-lima"
            : "flex min-h-11 cursor-pointer items-center rounded px-2 font-semibold underline-offset-4 hover:underline hover:decoration-lima hover:decoration-2"}>
            {a("signOut")}
          </button>
        </form>
      </li>
    </>
  );
}
