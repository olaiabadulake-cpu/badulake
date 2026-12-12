"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { enterCode, type CodeState } from "../../cuenta/dos-pasos-actions";
import { signOut } from "../../cuenta/actions";

const initial: CodeState = { status: "idle" };

export function CodeForm() {
  const t = useTranslations("Account");
  const locale = useLocale();
  const [state, action, pending] = useActionState(enterCode, initial);
  const error = state.status === "error" ? state.error : undefined;

  return (
    <>
      <form action={action} noValidate className="flex flex-col gap-4">
        <input type="hidden" name="locale" value={locale} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="code" className="etiqueta">{t("code")}</label>
          <input
            id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={7}
            required autoFocus aria-invalid={Boolean(error)} aria-describedby={error ? "code-error" : undefined}
            className="campo max-w-48"
          />
        </div>
        {error && (
          <p id="code-error" role="alert" className="error-texto">
            {error === "code" ? t("codeWrong") : t(`errors.${error}`)}
          </p>
        )}
        <button type="submit" disabled={pending} className="boton sm:self-start">
          {pending ? t("pending") : t("twoStepConfirm")}
        </button>
      </form>
      <form action={signOut} className="flex flex-col gap-2">
        <input type="hidden" name="locale" value={locale} />
        <p className="ayuda">{t("codeLost")}</p>
        <button type="submit" className="boton-2 sm:self-start">{t("signOut")}</button>
      </form>
    </>
  );
}
