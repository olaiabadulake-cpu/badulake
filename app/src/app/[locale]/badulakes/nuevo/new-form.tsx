"use client";

import { useActionState, useRef } from "react";
import { keepValues, useFocusFirstError } from "../../focus-first-error";
import { useLocale, useTranslations } from "next-intl";
import { createBadulake, type NewBadulakeState } from "../actions";

const initial: NewBadulakeState = { status: "idle" };

const input =
  "campo";

type Field = "neighborhood" | "city" | "province" | "description" | "date" | "address" | "seats";

export function NewBadulakeForm() {
  const t = useTranslations("Badulake");
  const locale = useLocale();
  const [state, action, pending] = useActionState(createBadulake, initial);
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state);
  const err = state.errors ?? {};
  const v = (k: Field) => state.values?.[k] ?? "";

  const props = (k: Field) => ({
    id: k,
    name: k,
    defaultValue: v(k),
    required: true,
    "aria-invalid": Boolean(err[k]),
    "aria-describedby": err[k] ? `${k}-error` : `${k}-hint`,
    className: input,
  });
  const note = (k: Field) =>
    err[k] ? (
      <p id={`${k}-error`} role="alert" className="error-texto">
        {err[k] === "offensive" ? t("errors.offensive") : t(`errors.${k}`)}
      </p>
    ) : (
      <p id={`${k}-hint`} className="ayuda">{t(`hints.${k}`)}</p>
    );

  return (
    <form ref={formRef} action={action} onSubmit={keepValues(action)} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="neighborhood" className="etiqueta">{t("neighborhood")}</label>
        <input {...props("neighborhood")} type="text" maxLength={40} autoComplete="off" />
        {note("neighborhood")}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="city" className="etiqueta">{t("city")}</label>
        <input {...props("city")} type="text" maxLength={40} autoComplete="off" />
        {note("city")}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="province" className="etiqueta">{t("province")}</label>
        <input {...props("province")} type="text" maxLength={30} autoComplete="off" />
        {note("province")}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="etiqueta">{t("description")}</label>
        <textarea {...props("description")} rows={4} maxLength={500} />
        {note("description")}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="date" className="etiqueta">{t("date")}</label>
        <input {...props("date")} type="datetime-local" />
        {note("date")}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="address" className="etiqueta">{t("address")}</label>
        <input {...props("address")} type="text" maxLength={200} autoComplete="off" />
        {note("address")}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="seats" className="etiqueta">{t("seats")}</label>
        <input {...props("seats")} type="number" min={5} max={10} step={1} defaultValue={v("seats") || "10"} />
        {note("seats")}
      </div>

      {err.notYet && <p role="alert" className="error-texto">{t("errors.notYet")}</p>}
      {err.generic && (
        <p role="alert" className="error-texto">{t("errors.generic")}</p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit" name="intent" value="publish" disabled={pending}
          className="boton"
        >
          {t("publish")}
        </button>
        <button
          type="submit" name="intent" value="draft" disabled={pending}
          className="boton-2"
        >
          {t("save")}
        </button>
      </div>
      {pending && <p role="status">{t("pending")}</p>}
    </form>
  );
}
