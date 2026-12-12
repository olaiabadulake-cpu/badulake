# Pruebas automáticas (Tarea 22.1, D-055)

Lo que OlaIA comprobaba a mano después de cada cambio ahora lo hace la máquina sola. Lo pidieron Rafa y Javi: «que no se rompa lo que ya funcionaba».

## Qué se prueba

| Prueba | Dónde | Cuánto tarda | Qué mira |
|---|---|---|---|
| **Revisión del código** | `npx eslint .` y `npx tsc --noEmit` | ~15 s | Errores de escritura y de tipos |
| **Pruebas pequeñas** | `app/tests/*.test.ts` (con la herramienta de Node, sin nada que instalar) y `app/scripts/comprobar-pruebas.mjs` | 1 s | La lógica que no necesita base de datos (cuándo termina un badulake, «Cerca de mí»…); que **ninguna de las 44 lenguas se quede sin un texto** y que las variables (`{count}`, `{word}`…) coincidan; que los fallos de la copia no se puedan encender en la web real |
| **Recorridos de una usuaria** | `app/e2e/recorridos.spec.ts` (Playwright, un navegador Chrome automático) | ~30 s | Portada, «Qué es» y 404 en castellano y euskera; el registro avisa a una menor sin borrar lo escrito; y el recorrido completo de abajo |
| **Seguridad y accesibilidad** (Tarea 8.5, D-059) | `app/e2e/seguridad.spec.ts` (Playwright y axe, el revisor de accesibilidad) | ~15 s | Cada queja de David Pardo: sin sesión no se lee ninguna tabla ni se llama a ninguna función; con sesión nadie ve correos, cuentas ni inscripciones de otra persona, ni en la base de datos ni en lo que la web manda al navegador; no hay contraseñas por defecto ni de menos de 8; contraste y accesibilidad (WCAG AA) en las páginas públicas; zoom permitido y nada se sale de lado con la letra al doble; ninguna imagen sin texto alternativo ni fotos con letras; y en la web real (solo leyendo): https obligatorio, escudos puestos, cuentas cerradas y la copia fuera de Google |
| **Que la encuentren** (Tarea 15.2, D-061) | `app/e2e/encontrar.spec.ts` | ~5 s | La copia no sale en buscadores (robots.txt lo cierra y el mapa de la web está vacío); «Qué es» tiene título, descripción y sus versiones en las 44 lenguas; la portada lleva datos estructurados y vista previa al compartir; los textos legales apuntan a /es; el embudo solo lo ve el equipo |
| **Rapidez en el móvil** (Tarea 16.2, D-062) | `app/e2e/rapidez.spec.ts` | ~10 s | Portada, «Qué es», «Entrar» y una página en búlgaro (otro alfabeto), en un móvil medio con 4G lento: el contenido se ve en menos de 2,5 s, la página pesa menos de 450 KB y no se baja Sentry si está apagado. Para medir a mano cualquier web: `node scripts/medir-rapidez.mjs <web> /es /eu …` |
| **Candado del cupo** (Tarea 19.1, D-063) | `app/e2e/candado.spec.ts` y `app/tests/reglas.test.ts` | ~10 s | Las reglas (cupo, lista de espera, fechas, cancelaciones) en `src/lib/reglas.ts`, probadas sin base de datos, y que la base de datos usa los mismos números. Y como si alguien se saltara la app: no se apunta a otra persona, ni en un borrador o cancelado, ni a lo suyo; el candado no deja pasar del cupo; la lista de espera solo cuando está lleno y sin colarse; cancelar solo lo propio y la dirección se borra. Prueba de carga aparte (solo en la copia): `node scripts/carga-apuntarse.mjs 120 10` |
| **Usuaria nueva** (Tarea 7.2, D-064) | `app/e2e/usuaria-nueva.spec.ts` | ~10 s | Con un móvil y sin cuenta, como pidió Daniel: la primera pantalla tiene menos de 30 palabras y un solo botón, que dice adónde lleva; «Crear cuenta» dice para qué sirve; «Qué es un badulake» está a un toque y tiene cuatro pasos cortos; nada que parezca un botón deja de serlo, ningún enlace lleva a una página que no existe, y con la red lenta los botones dicen «Enviando…» y no se pulsan dos veces |
| **Verificación en dos pasos** (Tarea 8.5, D-065) | `app/e2e/dos-pasos.spec.ts` | ~15 s | Una cuenta inventada la activa en «Mi cuenta» (la prueba calcula el código como la app del móvil), un código equivocado no vale, al volver a entrar se pide el código y sin él no se llega a ninguna página; saltándose la web, con solo la contraseña la base de datos no deja leer el perfil ni borrar la cuenta; con el código sí; y al quitarla vuelve a bastar la contraseña |
| **Sin conexión en su lengua** (Tarea 11.2, D-068) | `app/e2e/sin-conexion.spec.ts` | ~1 s | Con el service worker ya instalado, se corta la red y al abrir otra página sale el aviso «sin conexión» en la lengua de la dirección (francés y euskera), con su botón de reintentar |

**El recorrido completo**, con cuentas inventadas `auto-…@pruebas.badulake.app` y una contraseña al azar distinta en cada vez:

1. Una organizadora **crea su cuenta** en la web y entra directa a «Badulakes».
2. Intenta crear un badulake y ve «Todavía no puedes organizar» (no ha ido a ninguno). El equipo le da permiso.
3. **Crea y publica** un badulake de 5 plazas (ella + 4).
4. Se apuntan dos personas; **Ane se apunta desde la web** y ve la dirección exacta; otra persona lo llena.
5. **Mikel** llega tarde: ve «Ponerme en lista de espera», queda la 1.ª y no ve la dirección.
6. **Ane se borra**: Mikel entra solo desde la lista de espera y ya ve la dirección.
7. **Modo badulake**: el badulake se mueve a «dentro de una hora» (solo en la copia) y la organizadora sortea el orden; Mikel ve su puesto.
8. Todas **borran su cuenta**; la organizadora, desde la web («BORRAR»). Ya no puede entrar.

Al acabar no queda nada en la copia (comprobado el 12/12/2026: 0 cuentas y 0 badulakes automáticos). Si una prueba se corta a medias, la siguiente borra lo que quedara de más de 2 horas.

## Contra qué se prueba

- La web se **compila y se arranca en el ordenador** (`localhost:3100`, carpeta `.next-pruebas`) conectada a la **copia de pruebas** de Supabase. Nunca a la base de datos real (D-011): antes de empezar, la prueba llama a una función que solo existe en la copia y, si no está, se para sin tocar nada.
- Los fallos del guion (episodios 3 y 4) van **apagados** durante las pruebas.
- Dos ayudas solo de la copia, en `supabase/pruebas/03-pruebas-automaticas.sql` (ejecutado en la copia el 12/12/2026; **nunca en la real**): mover a hoy un badulake de una cuenta automática y limpiar cuentas automáticas viejas.
- **Condición:** en la copia, «Confirm email» tiene que seguir **apagado** (como está). Si se enciende para grabar el fallo 1, las pruebas fallan hasta volver a apagarlo.

## Cuándo se ejecutan

1. **Antes de cada commit** (`.githooks/pre-commit`): revisión del código y pruebas pequeñas siempre; los recorridos, cuando el commit toca `app/`, `supabase/` o las propias pruebas. **Si algo falla, el commit no se hace.**
2. **En GitHub** (`.github/workflows/pruebas.yml`) en cada cambio que llega a `main` y en cada propuesta de cambio: si algo falla, el cambio sale en rojo con el informe.
3. **A mano:** en `app/`, `npm run comprobar` (todo) o `npm test` (solo las pequeñas).

## Hecho por OlaIA (12/12/2026): tres cosas que solo podía hacer ella

El sistema de permisos de Claude no le deja hacer estas tres, porque cambian la configuración de GitHub y de Git o las instrucciones de las IA. **Las tres están hechas el 12/12/2026** (commits 31285a9 y el de las reglas en `AGENTS.md`); se dejan aquí por si hay que repetirlas en otro ordenador:

1. **Activar el aviso antes de cada commit en el Mac** (una sola vez):
   ```bash
   cd "/Users/badulake/Badulake app" && git config core.hooksPath .githooks
   ```
2. **Guardar en GitHub las claves de la copia de pruebas** (solo de la copia, nunca de la real; salen de `app/.env.pruebas` sin verse en pantalla):
   ```bash
   cd "/Users/badulake/Badulake app/app" && for k in SUPABASE_URL SUPABASE_PUBLISHABLE_KEY PRUEBAS_SUPABASE_REF; do s=PRUEBAS_${k#PRUEBAS_}; grep "^$k=" .env.pruebas | head -1 | cut -d= -f2- | tr -d '\n' | gh secret set "$s"; done && gh secret list
   ```
   Tienen que salir `PRUEBAS_SUPABASE_URL`, `PRUEBAS_SUPABASE_PUBLISHABLE_KEY` y `PRUEBAS_SUPABASE_REF`. Mientras no estén, GitHub hace la revisión y las pruebas pequeñas, y avisa de que los recorridos no se han probado allí.

3. **Reglas para los agentes en `app/AGENTS.md`.** El sistema de permisos tampoco deja a Claude cambiar ese archivo (son instrucciones para las IA). Texto propuesto, para añadir **debajo** del bloque de Next.js (sin tocarlo), o para decirle a Claude «sí, añade las reglas a AGENTS.md»:

   > **Reglas de Badulake para los agentes (Tarea 22.1, D-055).** Las pidieron Rafa y Javi.
   > 1. **Todo cambio lleva sus pruebas:** lo que hace la usuaria, en `e2e/recorridos.spec.ts`; la lógica sin base de datos, en `tests/`. Ver `docs/pruebas.md`.
   > 2. **Nada se guarda si las pruebas fallan.** Se ejecutan solas antes de cada commit; a mano, `npm run comprobar`. Si una prueba falla, se arregla el código; no se borra ni se debilita la prueba.
   > 3. **Dónde va la lógica:** las reglas de negocio (cupo, lista de espera, fechas, inscripciones, cancelaciones), en funciones de `src/lib/` con sus pruebas (Tarea 19.1). La base de datos guarda las reglas de seguridad (quién puede leer o cambiar qué) y el último candado del cupo. Las pantallas enseñan y llaman a las acciones; no deciden reglas.
   > 4. **Solo la copia de pruebas y cuentas inventadas** (`auto-…@pruebas.badulake.app`), nunca la base de datos real ni datos de personas reales (D-011). Claves en `.env.pruebas` y en los secretos de GitHub, nunca en el código.
   > 5. **Todo texto nuevo, a las 44 lenguas a la vez.** `tests/textos.test.ts` falla si falta alguno.
   > 6. **SQL, primero en la copia**; en la real solo cuando todo pasa, y apuntado en `supabase/` y `docs/decisiones.md`.

Opcional, más adelante: en Vercel se puede hacer que la web no se publique hasta que GitHub diga que las pruebas pasan («Deployment Checks»). Hoy no hace falta: el aviso antes de cada commit ya lo para en el Mac.

## Coste

**0 €.** GitHub Actions es gratis en repositorios públicos; Playwright y la herramienta de pruebas de Node son libres.

**Prueba de crecimiento (Tarea 16.2, D-070):** no va en la tanda automática porque necesita meter 3.000 badulakes en la copia con SQL. Se repite a mano con `app/scripts/carga-crecer.mjs` y `supabase/pruebas/relleno-crecer.sql`; pasos y resultados en [carga.md §3.c](carga.md).
