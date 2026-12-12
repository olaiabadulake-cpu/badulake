"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { useTranslations } from "next-intl";

// Botón de enviar que siempre responde (Tarea 7.2, D-064): Daniel vio botones que «no hacen nada».
// Mientras el servidor contesta, se bloquea (no se pulsa dos veces) y dice «Enviando…».
export function BotonEnviar({ children, className }: { children: ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  const t = useTranslations("Account");
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending || undefined}>
      {pending ? t("pending") : children}
    </button>
  );
}
