"use server";

import { redirect } from "@/i18n/navigation";
import { languages, type Locale } from "@/i18n/languages";
import { accountsOpen, createSupabase, idsOf } from "@/lib/supabase/server";
import { tooManyAttempts } from "@/lib/rate-limit";
import { reportReasons } from "@/lib/report";
import { decidirApunte, puedeBorrarse, puedeCancelar, validarNuevo, type Badulake } from "@/lib/reglas";

export type NewBadulakeState = {
  status: "idle" | "error";
  errors?: Partial<
    Record<"neighborhood" | "city" | "province" | "description" | "date" | "address" | "seats" | "notYet" | "generic", true | "offensive">
  >;
  // Lo que se había escrito, para no perderlo si hay un error.
  values?: Record<string, string>;
};

function readLocale(formData: FormData): Locale {
  const requested = String(formData.get("locale") ?? "");
  return Object.hasOwn(languages, requested) ? (requested as Locale) : "es";
}

const text = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();

// Crear un badulake: publicado de una vez o guardado como borrador. Todo se comprueba aquí, en el servidor, y la base de
// datos lo vuelve a comprobar (supabase/badulakes.sql).
export async function createBadulake(
  _prev: NewBadulakeState,
  formData: FormData,
): Promise<NewBadulakeState> {
  if (!accountsOpen) return { status: "error", errors: { generic: true } };

  const locale = readLocale(formData);
  const values = Object.fromEntries(
    ["neighborhood", "city", "province", "description", "date", "address", "seats"].map((k) => [k, text(formData, k)]),
  );
  const { neighborhood, city, province, description, date, address } = values;
  const seats = Number(values.seats);

  // Las reglas (largos, de 5 a 10 plazas y 48 horas de margen en hora de Madrid) están en
  // lib/reglas.ts (Tarea 19.1, D-063).
  const { errores, ofensivos } = validarNuevo(values as Parameters<typeof validarNuevo>[0], new Date());
  const errors: NonNullable<NewBadulakeState["errors"]> = {
    ...Object.fromEntries(errores.map((c) => [c, true])),
    ...Object.fromEntries(ofensivos.map((c) => [c, "offensive"])),
  };
  if (Object.keys(errors).length > 0) return { status: "error", errors, values };

  const supabase = await createSupabase();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect({ href: "/entrar?aviso=cuenta", locale });

  const { data, error } = await supabase.rpc("crear_badulake", {
    p_barrio: neighborhood,
    p_ciudad: city,
    p_provincia: province,
    p_descripcion: description,
    p_fecha_hora: date,
    p_direccion: address,
    p_plazas: seats,
  });
  if (error || !data) {
    console.error("[nuevo badulake]", error?.code, error?.message);
    if (/aun_no_puedes_organizar/.test(error?.message ?? "")) {
      return { status: "error", errors: { notYet: true }, values };
    }
    if (error?.code === "23514" && /fecha/.test(error.message)) {
      return { status: "error", errors: { date: true }, values };
    }
    return { status: "error", errors: { generic: true }, values };
  }

  // Botón principal «Publicar»: se publica de una vez (antes eran dos pasos). La base de datos
  // crea siempre en borrador; aquí se publica justo después. Si eso falla, queda en borrador con
  // su botón «Publicar» a la vista y se dice por qué (Tarea 5.3).
  let aviso = "";
  if (formData.get("intent") === "publish") aviso = await publishOrWhy(supabase, data);
  redirect({ href: `/badulakes/${data}${aviso}`, locale });
  return { status: "idle" };
}

// Pasar un borrador a publicado. La base de datos solo lo permite a su organizadora.
export async function publishBadulake(formData: FormData): Promise<void> {
  const locale = readLocale(formData);
  const id = text(formData, "id");
  let aviso = "";
  if (accountsOpen && /^[0-9a-f-]{36}$/.test(id)) {
    aviso = await publishOrWhy(await createSupabase(), id);
  }
  redirect({ href: `/badulakes/${id}${aviso}`, locale });
}

// Publica un borrador y devuelve el aviso que hay que enseñar ("" si ha ido bien).
async function publishOrWhy(supabase: Awaited<ReturnType<typeof createSupabase>>, id: string): Promise<string> {
  // Si falta menos de 48 horas (D-032) o aún no puede organizar (D-038), la base de datos no lo
  // publica: responde con un error de permiso (42501) o sin cambiar nada. Cualquier otro fallo
  // (conexión, etc.) se avisa aparte.
  const { data, error } = await supabase.from("badulakes").update({ estado: "publicado" }).eq("id", id).select("id");
  if (error && error.code !== "42501") {
    console.error("[publicar]", error.code, error.message);
    return "?aviso=no_publicado";
  }
  if (!error && data?.length) return "";
  // Si falta por haber ido antes (Tarea 5.2), se dice; si no, es el margen de 48 horas.
  const { data: puedo } = await supabase.rpc("puedo_organizar");
  return puedo === false ? "?aviso=aun_no_puedes" : "?aviso=no_publicable";
}

// Apuntarme (Tarea 19.1, D-063): la app decide con lib/reglas.ts si hay plaza o va a la lista de
// espera. La base de datos solo deja escribir lo propio y pone el último candado del cupo: si
// mientras tanto alguien ha cogido la última plaza responde «lleno» y se va a la lista; si alguien
// se ha borrado responde «hay_plaza» y se vuelve a intentar.
export async function joinBadulake(formData: FormData): Promise<void> {
  const locale = readLocale(formData);
  const id = text(formData, "id");
  let aviso = "";
  // Límite de intentos (D-023): 30 cada 10 minutos desde la misma conexión.
  if (accountsOpen && (await tooManyAttempts("apuntarme", 30, 10))) aviso = "?aviso=error";
  else if (accountsOpen && /^[0-9a-f-]{36}$/.test(id)) {
    aviso = `?aviso=${await apuntar(await createSupabase(), id)}`;
  }
  redirect({ href: `/badulakes/${id}${aviso}`, locale });
}

type Supa = Awaited<ReturnType<typeof createSupabase>>;

// Devuelve el aviso que se enseña: apuntada, en_espera, organizadora, no_disponible o error.
async function apuntar(supabase: Supa, id: string): Promise<string> {
  for (let intento = 0; intento < 3; intento++) {
    const [{ data: b }, { data: mios }, { data: dentro }, { data: espera }, { data: cuenta }, { data: suspendida }] = await Promise.all([
      supabase.from("badulakes").select("estado, fecha_hora, plazas, oculto").eq("id", id).maybeSingle<Badulake>(),
      supabase.rpc("mis_badulakes"),
      supabase.from("inscripciones").select("badulake_id").eq("badulake_id", id).maybeSingle(),
      supabase.from("espera").select("badulake_id").eq("badulake_id", id).maybeSingle(),
      supabase.rpc("plazas_ocupadas", { p_ids: [id] }).maybeSingle<{ ocupadas: number }>(),
      supabase.rpc("estoy_suspendida"),
    ]);
    if (!b) return "no_disponible";
    const decision = decidirApunte(b, cuenta?.ocupadas ?? 0, {
      organizo: idsOf(mios).includes(id), dentro: Boolean(dentro), enEspera: Boolean(espera), suspendida: suspendida === true,
    }, new Date());
    if (decision === "ya_dentro") return "apuntada";
    if (decision === "ya_en_espera") return "en_espera";
    if (decision === "suspendida") return "error";
    if (decision === "organizadora" || decision === "no_disponible") return decision;

    const tabla = decision === "plaza" ? "inscripciones" : "espera";
    const { error } = await supabase.from(tabla).insert({ badulake_id: id });
    if (!error || error.code === "23505") return decision === "plaza" ? "apuntada" : "en_espera";
    // El candado ha visto otra cosa que la app (alguien ha entrado o salido a la vez): otra vuelta.
    if (/Badulake: (lleno|hay_plaza)/.test(error.message)) continue;
    if (/Badulake: en_espera/.test(error.message)) return "en_espera";
    if (/Badulake: ya_dentro/.test(error.message)) return "apuntada";
    console.error("[apuntarme]", error.code, error.message);
    return error.code === "42501" ? "no_disponible" : "error";
  }
  return "error";
}

// Salir de la lista de espera (Tarea 20): RLS solo deja borrar mis propias filas.
export async function leaveWaitlist(formData: FormData): Promise<void> {
  const locale = readLocale(formData);
  const id = text(formData, "id");
  let aviso = "";
  if (accountsOpen && /^[0-9a-f-]{36}$/.test(id)) {
    const supabase = await createSupabase();
    const { error } = await supabase.from("espera").delete().eq("badulake_id", id);
    if (error) console.error("[salir de la espera]", error.code, error.message);
    aviso = `?aviso=${error ? "error" : "espera_salida"}`;
  }
  redirect({ href: `/badulakes/${id}${aviso}`, locale });
}

// Cancelar mi badulake (Tarea 20; Tarea 19.1, D-063): la app decide con lib/reglas.ts si se puede
// (es mío, publicado y sin empezar). La base de datos solo deja cancelar el propio en esas
// condiciones, apunta cuándo y borra la dirección exacta en el acto.
export async function cancelBadulake(formData: FormData): Promise<void> {
  const locale = readLocale(formData);
  const id = text(formData, "id");
  let aviso = "";
  if (accountsOpen && /^[0-9a-f-]{36}$/.test(id)) {
    const supabase = await createSupabase();
    const [{ data: b }, { data: mios }] = await Promise.all([
      supabase.from("badulakes").select("estado, fecha_hora, plazas").eq("id", id).maybeSingle<Badulake>(),
      supabase.rpc("mis_badulakes"),
    ]);
    if (!b || !puedeCancelar(b, idsOf(mios).includes(id), new Date())) aviso = "?aviso=no_disponible";
    else {
      const { data, error } = await supabase.from("badulakes").update({ estado: "cancelado" }).eq("id", id).select("id");
      if (error) console.error("[cancelar]", error.code, error.message);
      aviso = `?aviso=${error ? "error" : data?.length ? "cancelado" : "no_disponible"}`;
    }
  }
  redirect({ href: `/badulakes/${id}${aviso}`, locale });
}

// Borrarme: RLS solo deja borrar mis propias inscripciones. Si hay lista de espera, la base de
// datos hace entrar a la primera en la misma operación (supabase/cupo.sql).
export async function leaveBadulake(formData: FormData): Promise<void> {
  const locale = readLocale(formData);
  const id = text(formData, "id");
  if (accountsOpen && /^[0-9a-f-]{36}$/.test(id)) {
    const supabase = await createSupabase();
    // Solo antes de que empiece (lib/reglas.ts, D-063): después, la inscripción es la prueba de que fue.
    const { data: b } = await supabase.from("badulakes").select("estado, fecha_hora, plazas").eq("id", id).maybeSingle<Badulake>();
    if (!b || !puedeBorrarse(b, new Date())) redirect({ href: `/badulakes/${id}?aviso=no_disponible`, locale });
    const { error } = await supabase.from("inscripciones").delete().eq("badulake_id", id);
    if (error) console.error("[borrarme]", error.code, error.message);
    redirect({ href: `/badulakes/${id}?aviso=${error ? "error" : "borrada"}`, locale });
  }
  redirect({ href: `/badulakes/${id}`, locale });
}

// Denunciar un badulake (Tarea 13, D-026). La base de datos deja crear solo denuncias propias, de
// badulakes que la persona puede ver, y nadie puede leerlas desde la web (supabase/denuncias.sql).
export async function reportBadulake(formData: FormData): Promise<void> {
  const locale = readLocale(formData);
  const id = text(formData, "id");
  const reason = text(formData, "reason");
  const note = text(formData, "note");
  let aviso = "denuncia_error";
  if (
    accountsOpen && /^[0-9a-f-]{36}$/.test(id) &&
    (reportReasons as readonly string[]).includes(reason) && note.length <= 300
  ) {
    // Límite de intentos (D-023): 5 denuncias por hora desde la misma conexión.
    if (!(await tooManyAttempts("denunciar", 5, 60))) {
      const supabase = await createSupabase();
      const { error } = await supabase
        .from("denuncias")
        .insert({ badulake_id: id, motivo: reason, texto: note || null });
      if (!error) aviso = "denunciado";
      else if (error.code === "23505") aviso = "denuncia_repetida";
      else console.error("[denunciar]", error.code, error.message);
    }
  }
  redirect({ href: `/badulakes/${id}?aviso=${aviso}`, locale });
}

// «Quiero organizar» (Tarea 5.4, D-045): quien aún no puede organizar se lo pide al equipo. La base de
// datos guarda solo quién y cuándo; el equipo lo ve sin correo en /equipo.
export async function wantToOrganize(formData: FormData): Promise<void> {
  const locale = readLocale(formData);
  let aviso = "error";
  // Límite de intentos (D-023): 5 cada hora desde la misma conexión.
  if (accountsOpen && !(await tooManyAttempts("quiero_organizar", 5, 60))) {
    const supabase = await createSupabase();
    const { data, error } = await supabase.rpc("quiero_organizar");
    if (error) console.error("[quiero organizar]", error.code, error.message);
    else if (data === "ok" || data === "ya_pedido") aviso = "pedido";
    else if (data === "ya_puedes") aviso = "";
  }
  redirect({ href: `/badulakes/nuevo${aviso ? `?aviso=${aviso}` : ""}`, locale });
}
