// Errores del navegador a Sentry (Tarea 8.4, D-051). Solo si existe NEXT_PUBLIC_SENTRY_DSN
// (el DSN no es secreto: solo permite mandar errores a ese proyecto).
// Rapidez (Tarea 16.2, D-062): Sentry se carga aparte y solo si está encendido; si no, el móvil
// no descarga nada de él (antes eran ~150 KB en cada página aunque estuviera apagado).
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
if (dsn) {
  void Promise.all([import("@sentry/nextjs"), import("@/lib/sentry-opciones")]).then(([Sentry, { opciones }]) =>
    Sentry.init(opciones(dsn)),
  );
}
