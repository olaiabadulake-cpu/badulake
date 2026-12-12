// Pruebas de los recorridos (Tarea 22.1, D-055): la web se compila y se arranca en el ordenador conectada a la
// COPIA DE PRUEBAS (nunca a la base de datos real), y un navegador hace lo que haría una usuaria.
import { defineConfig } from "@playwright/test";
import { envPruebas, PUERTO, BASE } from "./e2e/ayuda";

const env = envPruebas();

export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  expect: { timeout: 15_000 },
  workers: 1,
  retries: 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: { baseURL: BASE, locale: "es-ES", timezoneId: "Europe/Madrid", trace: "retain-on-failure" },
  webServer: {
    command: `node scripts/sin-conexion.mjs && npx next build && npx next start -p ${PUERTO}`,
    url: `${BASE}/es`,
    timeout: 300_000,
    reuseExistingServer: false,
    stdout: "ignore",
    stderr: "pipe",
    env: {
      // Carpeta propia para no pisar la de `npm run dev`.
      NEXT_DIST_DIR: ".next-pruebas",
      SUPABASE_URL: env.SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY: env.SUPABASE_PUBLISHABLE_KEY,
      PRUEBAS_SUPABASE_REF: env.PRUEBAS_SUPABASE_REF,
      PRUEBAS_COPIA: "1",
      CUENTAS_ABIERTAS: "1",
      PRIVACY_NOTICE_READY: "true",
      // Los fallos del guion, apagados: se prueba la app como debe funcionar.
      PRUEBAS_DATOS_A_LA_VISTA: "0",
      PRUEBAS_BOTONES_CONFUSOS: "0",
      AVISOS_PUSH: "0",
      GOOGLE_ACTIVADO: "0",
      SITE_URL: BASE,
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
