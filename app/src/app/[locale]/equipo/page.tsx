import type { Metadata } from "next";
import { teamLang } from "@/i18n/content-lang";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { accountsOpen, createSupabase, getCurrentUser } from "@/lib/supabase/server";
import { reportReasons } from "@/lib/report";
import { permissionAction, requestAction, teamAction } from "./actions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Team");
  return { title: `${t("title")} · Badulake` };
}

// Panel del equipo (Tarea 13, D-026). Cerrado con CUENTAS_ABIERTAS y solo para las cuentas de la
// tabla `equipo`; para el resto de la gente la página no existe (404).
export default async function TeamPage({ searchParams }: PageProps<"/[locale]/equipo">) {
  if (!accountsOpen) notFound();
  const t = await getTranslations("Team");
  return (
    <div lang={await teamLang()} className="pagina">
      <h1 className="titulo-1">{t("title")}</h1>
      <Suspense fallback={<p>{t("loading")}</p>}>
        <Panel searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Panel({ searchParams }: Pick<PageProps<"/[locale]/equipo">, "searchParams">) {
  const t = await getTranslations("Team");
  return (
    <>
      <Counter />
      <Funnel />
      <h2 className="titulo-2">{t("reportsTitle")}</h2>
      <Suspense fallback={<p>{t("loading")}</p>}>
        <Reports searchParams={searchParams} />
      </Suspense>
    </>
  );
}

// Números agregados, sin datos personales (equipo_contador, D-029). Si no eres del equipo,
// Reports ya responde 404; aquí solo se pinta nada.
async function Counter() {
  const supabase = await createSupabase();
  const t = await getTranslations("Team");
  const { data, error } = await supabase.rpc("equipo_contador");
  if (error) return null;
  // Interés por opción (Tarea 17, D-030): solo el número de personas.
  const { data: interes } = await supabase.rpc("equipo_interes");
  const interesDe = (o: string) =>
    ((interes ?? []) as { opcion: string; personas: number }[]).find((r) => r.opcion === o)?.personas ?? 0;
  const c = (Array.isArray(data) ? data[0] : data) as
    | { cuentas: number; activas_30d: number; badulakes_publicados: number; inscripciones: number; lista_espera: number }
    | undefined;
  if (!c) return null;
  const items: [string, number][] = [
    [t("stats.accounts"), c.cuentas],
    [t("stats.active"), c.activas_30d],
    [t("stats.badulakes"), c.badulakes_publicados],
    [t("stats.signups"), c.inscripciones],
    [t("stats.waitlist"), c.lista_espera],
    [t("stats.vip"), interesDe("vip")],
    [t("stats.baducoins"), interesDe("baducoins")],
  ];
  return (
    <section aria-labelledby="contador" className="flex flex-col gap-3">
      <h2 id="contador" className="titulo-2">{t("stats.title")}</h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map(([label, n]) => (
          <div key={label} className="tarjeta gap-1">
            <dt className="ayuda font-medium">{label}</dt>
            <dd className="font-display text-3xl font-bold">{n}</dd>
          </div>
        ))}
      </dl>
      <p className="ayuda">{t("stats.note")}</p>
    </section>
  );
}

// Embudo por mes (Tarea 15.2, D-061): cuentas → apuntes → han ido. Solo números, sin personas.
// Las visitas no están aquí: las cuenta Vercel Web Analytics, sin cookies.
async function Funnel() {
  const supabase = await createSupabase();
  const t = await getTranslations("Team");
  const locale = await getLocale();
  const { data, error } = await supabase.rpc("equipo_embudo");
  if (error || !Array.isArray(data)) return null;
  const filas = data as { mes: string; cuentas: number; apuntes: number; han_ido: number }[];
  const mes = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <section aria-labelledby="embudo" className="flex flex-col gap-3">
      <h2 id="embudo" className="titulo-2">{t("funnel.title")}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr>
              <th scope="col" className="py-1 pr-3">{t("funnel.month")}</th>
              <th scope="col" className="py-1 pr-3">{t("funnel.accounts")}</th>
              <th scope="col" className="py-1 pr-3">{t("funnel.signups")}</th>
              <th scope="col" className="py-1">{t("funnel.went")}</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.mes} className="border-t">
                <th scope="row" className="py-1 pr-3 font-medium">{mes.format(new Date(f.mes))}</th>
                <td className="py-1 pr-3">{f.cuentas}</td>
                <td className="py-1 pr-3">{f.apuntes}</td>
                <td className="py-1">{f.han_ido}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="ayuda">{t("funnel.note")}</p>
    </section>
  );
}

type Report = {
  id: string; creada_en: string; motivo: string; texto: string | null; badulake_id: string;
  titulo: string; descripcion: string; zona: string; fecha_hora: string; oculto: boolean;
  suspendida: boolean; denuncias_del_badulake: number;
};

async function Reports({ searchParams }: Pick<PageProps<"/[locale]/equipo">, "searchParams">) {
  const { aviso } = await searchParams;
  const locale = await getLocale();
  const user = await getCurrentUser();
  if (!user) redirect({ href: "/entrar?aviso=cuenta", locale });
  const supabase = await createSupabase();
  const { data: isTeam } = await supabase.rpc("soy_equipo");
  if (isTeam !== true) notFound();

  const t = await getTranslations("Team");
  const tr = await getTranslations("Report");
  const { data, error } = await supabase.rpc("equipo_denuncias");
  if (error) console.error("[equipo]", error.code, error.message);
  const reports = (data ?? []) as Report[];
  // Peticiones de «Quiero organizar» (Tarea 5.4, D-045): sin correo, solo desde cuándo y el idioma.
  const { data: reqData, error: reqError } = await supabase.rpc("equipo_solicitudes");
  if (reqError) console.error("[equipo]", reqError.code, reqError.message);
  const requests = (reqData ?? []) as { id: string; creada_en: string; idioma: string | null }[];
  const reqFmt = new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Madrid" });

  const notices = [
    "ocultar", "mostrar", "suspender", "resolver", "permiso_dado", "permiso_quitado", "permiso_no_existe",
    "permiso_ya_tenia", "permiso_no_tenia", "solicitud_dada", "solicitud_descartada", "error",
  ] as const;
  const notice = notices.find((n) => n === aviso) ?? null;
  const date = new Intl.DateTimeFormat(await teamLang(), {
    dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Madrid",
  });
  const solid = "boton !text-base";
  const outline = "boton-2 !text-base";
  const danger = "boton-2 !border-error !text-base !text-error";

  const button = (r: Report, kind: string, label: string, cls: string) => (
    <form action={teamAction}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={r.id} />
      <input type="hidden" name="kind" value={kind} />
      <button type="submit" className={cls}>{label}</button>
    </form>
  );

  return (
    <>
      <p className="ayuda">{t("intro")}</p>
      {notice && (
        <p
          role={notice === "error" ? "alert" : "status"}
          className={notice === "error" ? "aviso-error" : "aviso"}
        >
          {t(`notices.${notice}`)}
        </p>
      )}
      <section aria-labelledby="solicitudes" className="tarjeta gap-3">
        <h2 id="solicitudes" className="titulo-3">{t("requests.title")}</h2>
        <p className="ayuda">{t("requests.help")}</p>
        {requests.length === 0 ? (
          <p>{t("requests.empty")}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {requests.map((r) => (
              <li key={r.id} className="flex flex-col gap-2 border-t border-noche/20 pt-3">
                <p>{t("requests.item", { date: reqFmt.format(new Date(r.creada_en)), lang: r.idioma ?? "—" })}</p>
                <form action={requestAction} className="flex flex-wrap gap-3">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={r.id} />
                  <button type="submit" name="kind" value="dar" className={solid}>{t("requests.give")}</button>
                  <button type="submit" name="kind" value="descartar" className={outline}>{t("requests.dismiss")}</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="permiso" className="tarjeta gap-3">
        <h2 id="permiso" className="titulo-3">{t("permission.title")}</h2>
        <p className="ayuda">{t("permission.help")}</p>
        <form action={permissionAction} className="flex flex-col gap-3">
          <input type="hidden" name="locale" value={locale} />
          <label htmlFor="permiso-correo" className="etiqueta">{t("permission.email")}</label>
          <input
            id="permiso-correo" name="correo" type="email" required autoComplete="off"
            maxLength={254} className="campo"
          />
          <div className="flex flex-wrap gap-3">
            <button type="submit" name="kind" value="dar" className={solid}>{t("permission.give")}</button>
            <button type="submit" name="kind" value="quitar" className={outline}>{t("permission.remove")}</button>
          </div>
        </form>
      </section>
      {reports.length === 0 ? (
        <p className="text-lg">{t("empty")}</p>
      ) : (
        <>
          <p className="etiqueta">{t("count", { count: reports.length })}</p>
          <ul className="flex flex-col gap-5">
            {reports.map((r) => {
              const reason = (reportReasons as readonly string[]).includes(r.motivo) ? r.motivo : "otro";
              return (
                <li key={r.id} className="tarjeta gap-3">
                  <h2 className="titulo-3">{r.titulo}</h2>
                  <p role="group" className="flex flex-wrap gap-2">
                    {r.oculto && <span className="etiqueta-pildora">{t("hidden")}</span>}
                    {r.suspendida && <span className="etiqueta-pildora">{t("suspended")}</span>}
                  </p>
                  <dl className="flex flex-col gap-2">
                    <div>
                      <dt className="ayuda font-medium">{t("reason")}</dt>
                      <dd>{tr(`reasons.${reason}`)}</dd>
                    </div>
                    {r.texto && (
                      <div>
                        <dt className="ayuda font-medium">{t("note")}</dt>
                        <dd className="whitespace-pre-line">{r.texto}</dd>
                      </div>
                    )}
                    <div>
                      <dt className="ayuda font-medium">{t("reportedOn")}</dt>
                      <dd>
                        {date.format(new Date(r.creada_en))} · {t("reportsOfThis", { count: r.denuncias_del_badulake })}
                      </dd>
                    </div>
                    <div>
                      <dt className="ayuda font-medium">{t("badulake")}</dt>
                      <dd className="whitespace-pre-line">{r.descripcion}</dd>
                      <dd className="ayuda">
                        {r.zona} · {date.format(new Date(r.fecha_hora))}
                      </dd>
                    </div>
                  </dl>
                  <div className="flex flex-wrap gap-3">
                    {r.oculto ? button(r, "mostrar", t("show"), outline) : button(r, "ocultar", t("hide"), outline)}
                    {!r.suspendida && button(r, "suspender", t("suspend"), danger)}
                    {button(r, "resolver", t("resolve"), solid)}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
