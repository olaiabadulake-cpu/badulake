<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Reglas de Badulake para los agentes (Tarea 22.1, D-055)

Las pidieron Rafa y Javi.

1. **Todo cambio lleva sus pruebas:** lo que hace la usuaria, en `e2e/recorridos.spec.ts`; la lógica sin base de datos, en `tests/`. Ver `docs/pruebas.md`.
2. **Nada se guarda si las pruebas fallan.** Se ejecutan solas antes de cada commit; a mano, `npm run comprobar`. Si una prueba falla, se arregla el código; no se borra ni se debilita la prueba.
3. **Dónde va la lógica:** las reglas de negocio (cupo, lista de espera, fechas, inscripciones, cancelaciones), en funciones de `src/lib/` con sus pruebas (Tarea 19.1). La base de datos guarda las reglas de seguridad (quién puede leer o cambiar qué) y el último candado del cupo. Las pantallas enseñan y llaman a las acciones; no deciden reglas.
4. **Solo la copia de pruebas y cuentas inventadas** (`auto-…@pruebas.badulake.app`), nunca la base de datos real ni datos de personas reales (D-011). Claves en `.env.pruebas` y en los secretos de GitHub, nunca en el código.
5. **Todo texto nuevo, a las 44 lenguas a la vez.** `tests/textos.test.ts` falla si falta alguno.
6. **SQL, primero en la copia**; en la real solo cuando todo pasa, y apuntado en `supabase/` y `docs/decisiones.md`.
7. **Cada cambio se revisa también por seguridad** (Tarea 8.5, `docs/seguridad.md` §21.6): quién puede ver o escribir cada dato (RLS y funciones), qué datos personales entran o salen, claves fuera del código y del navegador, y una prueba automática para cada regla de seguridad nueva.
