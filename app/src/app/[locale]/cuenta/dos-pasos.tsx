"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { removeTwoStep, twoStepAction, type TwoStepState } from "./dos-pasos-actions";

const initial: TwoStepState = { status: "idle" };

// Verificación en dos pasos en «Mi cuenta» (Tarea 8.5, D-065). Opcional.
export function TwoStep({ on }: { on: boolean }) {
  const t = useTranslations("Account");
  const [state, action, pending] = useActionState(twoStepAction, initial);
  const [removed, remove, removing] = useActionState(removeTwoStep, initial);
  const active = (on && removed.status !== "removed") || state.status === "done";
  const error = state.status === "scan" || state.status === "error" ? state.error : undefined;

  return (
    <section aria-labelledby="ts-title" className="flex flex-col gap-4">
      <h2 id="ts-title" className="titulo-2">{t("twoStepTitle")}</h2>

      {active ? (
        <>
          <p role={state.status === "done" ? "status" : undefined} className={state.status === "done" ? "aviso" : undefined}>
            {t("twoStepOn")}
          </p>
          <form action={remove}>
            <button type="submit" disabled={removing} className="boton-2">
              {removing ? t("pending") : t("twoStepRemove")}
            </button>
          </form>
          {removed.status === "error" && <p role="alert" className="error-texto">{t("errors.generic")}</p>}
        </>
      ) : state.status === "scan" ? (
        <form action={action} noValidate className="flex flex-col gap-4">
          <input type="hidden" name="step" value="confirm" />
          <p>{t("twoStepScan")}</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- el QR lo da Supabase como imagen SVG en la propia respuesta */}
          <img src={state.qr} alt={t("twoStepQrAlt")} width={180} height={180} className="rounded-xl bg-white p-2" />
          <p className="ayuda">
            {t("twoStepKey")}: <code className="break-all font-mono text-base">{state.secret}</code>
          </p>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ts-code" className="etiqueta">{t("code")}</label>
            <input
              id="ts-code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={7}
              required aria-invalid={Boolean(error)} aria-describedby={error ? "ts-error" : undefined}
              className="campo max-w-48"
            />
          </div>
          {error && (
            <p id="ts-error" role="alert" className="error-texto">
              {error === "code" ? t("codeWrong") : t(`errors.${error}`)}
            </p>
          )}
          <button type="submit" disabled={pending} className="boton sm:self-start">
            {pending ? t("pending") : t("twoStepConfirm")}
          </button>
        </form>
      ) : (
        <form action={action} className="flex flex-col gap-4">
          <input type="hidden" name="step" value="start" />
          <p>{t("twoStepOff")}</p>
          {removed.status === "removed" && <p role="status" className="aviso">{t("twoStepRemoved")}</p>}
          {error && <p role="alert" className="error-texto">{t(`errors.${error}`)}</p>}
          <button type="submit" disabled={pending} className="boton-2 sm:self-start">
            {pending ? t("pending") : t("twoStepStart")}
          </button>
        </form>
      )}
    </section>
  );
}
