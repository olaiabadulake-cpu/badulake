// Ayudas de las pruebas de recorridos (Tarea 22.1, D-055). Solo contra la COPIA DE PRUEBAS, nunca contra la real.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Variables: en GitHub vienen de sus secretos; en el Mac, de app/.env.pruebas (ignorado por Git).
export function envPruebas(): Record<string, string> {
  const env: Record<string, string> = {};
  const file = join(process.cwd(), ".env.pruebas");
  if (existsSync(file)) {
    for (const line of readFileSync(file, "utf8").split("\n")) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  for (const k of ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "PRUEBAS_SUPABASE_REF"]) {
    if (process.env[k]) env[k] = process.env[k] as string;
  }
  const ref = env.PRUEBAS_SUPABASE_REF ?? "";
  if (!/^[a-z0-9]{10,}$/.test(ref) || new URL(env.SUPABASE_URL ?? "http://x").hostname !== `${ref}.supabase.co`) {
    throw new Error("Faltan las variables de la copia de pruebas (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, PRUEBAS_SUPABASE_REF).");
  }
  return env;
}

export const PUERTO = 3100;
export const BASE = `http://localhost:${PUERTO}`;

// Textos de la web en castellano, para buscar los botones por lo que pone (como haría una persona).
const es = JSON.parse(readFileSync(join(process.cwd(), "messages", "es.json"), "utf8"));
export function t(path: string, vars: Record<string, string | number> = {}): string {
  let s = path.split(".").reduce((a, b) => a?.[b], es) as unknown as string;
  if (typeof s !== "string") throw new Error(`No existe el texto ${path}`);
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

// Cuentas inventadas de esta ejecución: auto-<rol>-<marca>@pruebas.badulake.app (D-011).
export const marca = `${Date.now().toString(36)}${randomBytes(3).toString("hex")}`;
export const contrasena = `Auto-${randomBytes(9).toString("base64url")}-1`;
export const correo = (rol: string) => `auto-${rol}-${marca}@pruebas.badulake.app`;

export function cliente(): SupabaseClient {
  const env = envPruebas();
  return createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Crea una cuenta inventada sin pasar por la web (para las personas «de relleno») y la deja con sesión.
export async function cuentaDeRelleno(rol: string): Promise<SupabaseClient> {
  const sb = cliente();
  const { data, error } = await sb.auth.signUp({
    email: correo(rol),
    password: contrasena,
    options: { data: { fecha_nacimiento: "1990-05-05", idioma: "es" } },
  });
  if (error || !data.session) throw new Error(`No se pudo crear ${rol}: ${error?.message ?? "sin sesión (¿«Confirm email» encendido en la copia?)"}`);
  return sb;
}

export async function entrarApi(email: string, password: string): Promise<SupabaseClient | null> {
  const sb = cliente();
  const { error } = await sb.auth.signInWithPassword({ email, password });
  return error ? null : sb;
}

// Fecha para el formulario (hora de Madrid aproximada): dentro de `dias` días a las 18:00.
export function fechaFormulario(dias: number): string {
  const d = new Date(Date.now() + dias * 86_400_000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T18:00`;
}
