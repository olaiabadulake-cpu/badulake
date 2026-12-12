# Herramientas

| Herramienta | Para qué | Desde |
|---|---|---|
| [Claude](https://claude.ai) (app de escritorio, Mac) | La IA que programa, documenta y maneja el ordenador | Día 1 |
| [Riverside](https://riverside.com) | Grabar las sesiones: cámara, pantalla e invitados | Día 1 |
| iPhone en trípode con la app de Riverside | Segunda cámara para hablarle al público | Día 1 |
| Google Drive | Bitácora interna del experimento | Día 1 |
| GitHub | Código y documentación pública (este repositorio) | Día 1 |
| [Vercel](https://vercel.com) (plan gratuito Hobby) | Publicar la app en internet: cada cambio en GitHub se publica solo | Día 1 |
| [Node.js](https://nodejs.org) 26 (LTS), instalado con [fnm](https://github.com/Schniz/fnm) | Ejecutar la app en el Mac | Día 1 |
| [GitHub CLI](https://cli.github.com) (`gh`) | Manejar GitHub desde el Terminal | Día 1 |
| [Next.js](https://nextjs.org) 16 + TypeScript | La base de la aplicación web | Día 1 |
| [next-intl](https://next-intl.dev) | Euskera y castellano | Día 1 |
| [Tailwind CSS](https://tailwindcss.com) | Los estilos (colores, tamaños, espacios) | Día 1 |
| [Itzuli](https://www.euskadi.eus/itzuli/) (Gobierno Vasco) y [Elia](https://elia.eus) (Elhuyar) | Revisar los textos en euskera (no usamos el traductor de Google) | Día 1 |
| [Supabase](https://supabase.com) (plan gratuito, Frankfurt, UE) | La base de datos. Claves solo en `app/.env.local` y en Vercel | Día 1 (tarea 2) |
| Segundo proyecto de Supabase (`badulake-pruebas`) y de Vercel (rama `pruebas`) | La copia con datos inventados para grabar los fallos del guion (D-035). Gratis | Tarea 22 |
| [DeepL](https://www.deepl.com/translator) | Traducir la web a la mayoría de lenguas europeas (versión web gratuita, sin cuenta) | Día 1 |
| [Proxecto Nós](http://tradutor.nos.gal) (Xunta y USC) | Traducir al gallego | Día 1 |
| [TartuNLP](https://translate.ut.ee) (Universidad de Tartu) | Traducir al sami del norte | Día 1 |
| [Frysker](https://frysker.nl) (Fryske Akademy) | Traducir al frisón | Día 1 |
| [Tradutur](https://tradutur-informatik.uibk.ac.at) (Universidad de Innsbruck) | Traducir al ladino | Día 1 |
| [Resend](https://resend.com) (plan gratuito, UE) | Enviar los correos de la cuenta (confirmar el registro, cambiar la contraseña) desde no-responder@badulake.app. Detalle abajo | Tarea 10 |

Las herramientas para programar la app se añaden aquí a medida que las elegimos.

## Resend (Tarea 10, D-054)

**Hecho el 30/11/2026:** OlaIA creó la cuenta entrando con Google. Claude:

- Añadió el dominio `badulake.app` en la **región UE (Irlanda, `eu-west-1`)**, sin seguimiento de aperturas ni clics y sin recibir correo.
- Creó dos claves **solo de envío**: `supabase-pruebas` y `supabase-real`. Resend no deja limitarlas a un dominio hasta que esté verificado; como la cuenta solo tiene `badulake.app`, de momento da igual. Al verificarlo, limitar las dos a `badulake.app` (Resend → API keys → editar).
- Puso el SMTP propio en los dos proyectos de Supabase (Authentication → Emails → SMTP Settings): remitente `no-responder@badulake.app`, nombre «Badulake», `smtp.resend.com`, puerto 465, usuario `resend` y la clave como contraseña. Las claves solo están en Supabase: ni en el repositorio, ni en el chat, ni en Vercel.
- Subió el límite de Supabase a 100 correos por hora (Authentication → Rate Limits) y cargó las plantillas de `supabase/correos/` (asunto en la primera línea de cada archivo; se pega desde `<!doctype html>`).

**Registros DNS que tiene que poner Sistemas** (zona `badulake.app` en Azure DNS; pedidos a Alberto del Moral):

| Tipo | Nombre | Valor |
|---|---|---|
| TXT | `resend._domainkey` | la clave DKIM que enseña Resend → Domains → badulake.app (empieza por `p=MIGfMA0G…` y acaba en `…wIDAQAB`) |
| CNAME | `rsend` | `rsend-euw1.forge.rmta.net` |
| CNAME | `send` | `send.forge.rmta.net` |
| TXT | `_dmarc` | `v=DMARC1; p=none;` |

**Hecho el 02/12/2026:** Sistemas (Alberto del Moral) puso los 4 registros y el registro A nuevo el 01/12/2026. Claude verificó el dominio en Resend (estado «Verified»), limitó las dos claves a `badulake.app` y probó el correo de verdad desde la copia: una cuenta de prueba con el buzón del proyecto (`olaiabadulake+prueba-resend@gmail.com`, creada por SQL y borrada al acabar) pidió «He olvidado la contraseña»; el correo llegó desde `no-responder@badulake.app` a la **bandeja de entrada** de Gmail (no a spam), con los dos botones, y el enlace abrió «Elige una contraseña nueva» en la copia.

## Sentry (Tarea 8.4, D-051)

**Hecho el 21/11/2026:** OlaIA creó la cuenta entrando con Google. La organización es `badulake` y los datos están en la UE (Frankfurt). Claude creó el proyecto Next.js `badulake`, activó Require Data Scrubber, los Default Scrubbers y Prevent Storing of IP Addresses, y puso `SENTRY_DSN` y `NEXT_PUBLIC_SENTRY_DSN` en Vercel, solo en **badulake-pruebas**. La web real sigue sin DSN, así que Sentry está apagado allí hasta el lanzamiento. El DSN no es secreto: viaja en la página; aun así no se copia aquí.

### Pasos originales

El código ya está en la web y no hace nada hasta que existan las variables. Pasos para OlaIA (unos 10 minutos):

1. Entrar en https://sentry.io/signup/ con la cuenta de Google del proyecto (la que tiene la verificación en dos pasos). **Plan:** Developer (gratis). **Data storage location: European Union (Frankfurt)** — se elige al crear la organización y luego no se puede cambiar.
2. Crear un proyecto de tipo **Next.js** llamado `badulake`. En la pantalla de instalación no hay que hacer nada: solo copiar el **DSN** (empieza por `https://` y acaba en `.ingest.de.sentry.io/…`).
3. En Sentry → Settings → Security & Privacy: activar **Data Scrubber** y **Prevent Storing of IP Addresses**.
4. En Vercel, en **badulake-pruebas** (y, cuando se quiera, en la real): Settings → Environment Variables → añadir `SENTRY_DSN` y `NEXT_PUBLIC_SENTRY_DSN`, las dos con el DSN. Después, Deployments → «Redeploy».
5. Avisar a Claude para comprobar que llega un error de prueba y apuntarlo en la hoja de costes (pestañas Costes: 0 €; Cuentas y accesos: dónde está guardado el acceso).

## Pruebas automáticas: GitHub Actions y Playwright (Tarea 22.1, D-055)

- **GitHub Actions:** ejecuta las pruebas en GitHub en cada cambio. Gratis en repositorios públicos. Sin cuenta nueva: es parte del GitHub del proyecto. Usa tres secretos del repositorio con las claves de la **copia de pruebas** (pendiente de que OlaIA los guarde, [pruebas.md](pruebas.md)).
- **Playwright** (Microsoft, libre): abre un Chrome automático que hace los recorridos de una usuaria. Sin cuenta ni coste; se instala con `npm install` en `app/` y `npx playwright install chromium`.
- **Herramienta de pruebas de Node** (`node --test`): ya viene con Node. Sin instalar nada.
