"use server";

import { redirect } from "@/i18n/navigation";
import { tooManyAttempts } from "@/lib/rate-limit";
import { accountsOpen, createSupabase, getCurrentUser } from "@/lib/supabase/server";
import { readLocaleOf } from "./actions";

// Verificación en dos pasos (Tarea 8.5, D-065), opcional: además de la contraseña, un código de
// 6 cifras de una app del móvil (Google Authenticator, Microsoft Authenticator…). Supabase guarda
// la clave; aquí no se guarda nada. Gratis en el plan de Supabase que usamos (los SMS no lo son).

export type TwoStepState =
  | { status: "idle" | "done" | "removed" }
  | { status: "scan"; factorId: string; qr: string; secret: string; error?: "code" | "generic" | "tooMany" }
  | { status: "error"; error: "generic" | "tooMany" };

const CODE = /^\d{6}$/;
const readCode = (formData: FormData) => String(formData.get("code") ?? "").replace(/\s/g, "");

// Paso 1: Supabase crea la clave y devuelve el código QR para escanearlo con la app del móvil.
export async function startTwoStep(): Promise<TwoStepState> {
  if (!(await getCurrentUser())) return { status: "error", error: "generic" };
  if (await tooManyAttempts("dos_pasos", 10, 15)) return { status: "error", error: "tooMany" };
  const supabase = await createSupabase();
  // Los intentos a medias de antes (sin confirmar) se borran para no acumularlos.
  const { data: factors } = await supabase.auth.mfa.listFactors();
  for (const f of factors?.all ?? []) {
    if (f.factor_type === "totp" && f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id });
  }
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "Badulake" });
  if (error || !data) {
    console.error("[dos-pasos]", error?.code, error?.message);
    return { status: "error", error: "generic" };
  }
  return { status: "scan", factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}

// Paso 2: la persona escribe el código que le enseña la app; si vale, queda activada.
export async function confirmTwoStep(prev: TwoStepState, formData: FormData): Promise<TwoStepState> {
  if (prev.status !== "scan") return { status: "error", error: "generic" };
  if (await tooManyAttempts("dos_pasos", 10, 15)) return { ...prev, error: "tooMany" };
  const code = readCode(formData);
  if (!CODE.test(code)) return { ...prev, error: "code" };
  const supabase = await createSupabase();
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: prev.factorId, code });
  if (error) return { ...prev, error: error.code === "mfa_verification_failed" ? "code" : "generic" };
  return { status: "done" };
}

export async function twoStepAction(prev: TwoStepState, formData: FormData): Promise<TwoStepState> {
  return formData.get("step") === "confirm" ? confirmTwoStep(prev, formData) : startTwoStep();
}

// Quitarla (hace falta haber entrado con el código, así que solo puede hacerlo su dueña).
export async function removeTwoStep(): Promise<TwoStepState> {
  if (!(await getCurrentUser())) return { status: "error", error: "generic" };
  const supabase = await createSupabase();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  for (const f of factors?.totp ?? []) {
    const { error } = await supabase.auth.mfa.unenroll({ factorId: f.id });
    if (error) {
      console.error("[dos-pasos-quitar]", error.code, error.message);
      return { status: "error", error: "generic" };
    }
  }
  // La sesión vuelve a ser de un solo paso.
  await supabase.auth.refreshSession();
  return { status: "removed" };
}

// Al entrar: el código de la app del móvil.
export type CodeState = { status: "idle" } | { status: "error"; error: "code" | "generic" | "tooMany" };

export async function enterCode(_prev: CodeState, formData: FormData): Promise<CodeState> {
  if (!accountsOpen) return { status: "error", error: "generic" };
  const locale = await readLocaleOf(formData);
  // 10 intentos cada 15 minutos por conexión: un código de 6 cifras no se puede adivinar probando.
  if (await tooManyAttempts("codigo", 10, 15)) return { status: "error", error: "tooMany" };
  const code = readCode(formData);
  if (!CODE.test(code)) return { status: "error", error: "code" };
  const supabase = await createSupabase();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const factor = factors?.totp?.[0];
  if (!factor) {
    redirect({ href: "/entrar?aviso=cuenta", locale });
    return { status: "idle" };
  }
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
  if (error) return { status: "error", error: error.code === "mfa_verification_failed" ? "code" : "generic" };
  const { data: pending } = await supabase.rpc("edad_pendiente");
  redirect({ href: pending === true ? "/confirmar-edad" : "/badulakes", locale });
  return { status: "idle" };
}
