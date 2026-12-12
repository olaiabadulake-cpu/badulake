# Licencias de imágenes, dibujos y letras de la app

Tarea 14.2 · decisión [D-067](decisiones.md) · lo pidió David Pardo. Revisado el 12/12/2026.

**Resumen:** la app no usa fotos, ilustraciones compradas ni bancos de imágenes. Los dibujos son propios y las letras son libres. Solo hay **dos cosas de terceros**: las tipografías (licencia libre OFL) y la «G» de Google, que es una marca que Google obliga a usar tal cual en su botón.

| Qué | Dónde está | De quién es | Licencia o permiso | Qué hay que hacer |
|---|---|---|---|---|
| Tipografía **Unbounded** (títulos) | `app/src/app/[locale]/layout.tsx` y `global-not-found.tsx`, con `next/font/google`: se descarga al compilar y se sirve desde la propia web | NORD ID (diseño), Google Fonts | **SIL Open Font License 1.1**: se puede usar, incrustar y redistribuir gratis, también con fines comerciales; no se puede vender la fuente sola | Nada. Si algún día se copia el archivo de la fuente al repositorio, añadir al lado el texto de la licencia OFL |
| Tipografía **Roboto** (texto) | Igual que Unbounded | Christian Robertson, Google | **SIL Open Font License 1.1** (desde 2023; antes Apache 2.0) | Nada |
| Letra de la **vista previa al compartir** (`/vista/[id]`, la imagen que sale en WhatsApp) | `app/src/app/[locale]/vista/[id]/opengraph-image.tsx` | Noto Sans, la que trae Next.js de serie | **SIL Open Font License 1.1** | Nada |
| **Logotipo** «BADULAKE» en pastilla rosa y **símbolo «ë»** (icono de la app) | `app/src/app/[locale]/logo.tsx`, `app/src/app/icon.svg`, `app/public/iconos/*.png` | Dibujados en SVG para Badulake, a partir de la careta de LIN3S (D-052) | De EITB (encargo del programa). El nombre y la imagen definitiva de la marca los entrega LIN3S y los valida Miren Sanz (EITB) | **Pendiente:** cuando LIN3S entregue la identidad, sustituir y confirmar con EITB por escrito la cesión de derechos del logo e iconos |
| **Pegatinas** de la portada (bolsa, estrella…) | `app/src/app/[locale]/logo.tsx` (`PegatinaDefs`) | Dibujos propios sencillos hechos en SVG para Badulake; **no** son las ilustraciones originales de la careta (D-052) | Propios del proyecto (EITB) | Nada. Si LIN3S entrega sus ilustraciones, se cambian y se apunta aquí su licencia |
| **Iconos** de la interfaz (globo de idiomas, menú, marcas de «hecho», flechas del Modo badulake) | `language-switch.tsx`, `mobile-menu.tsx`, `what-is.tsx`, `badulakes/[id]/dia/dia-panel.tsx` | Dibujados a mano en SVG (formas básicas: círculos y líneas), no copiados de ninguna colección de iconos | Propios del proyecto | Nada. La app no usa librerías de iconos |
| «**G**» de colores de Google | `app/src/app/[locale]/google-button.tsx` (botón «Continuar con Google», solo en la copia) | Google LLC (marca registrada) | Las normas de marca de Google para «Sign in with Google» obligan a usar su logotipo sin cambiarlo; no se puede usar para otra cosa | Mantenerla tal cual y solo en ese botón |
| Nombres de las lenguas en el selector | `app/src/i18n/languages.ts` | Datos, no obra protegida | — | Nada |
| Colores de la careta (índigo, rosa, lima…) | `app/src/app/globals.css` | Los colores no tienen derechos de autor; salen de la careta de LIN3S | — | Nada |

**Imágenes generadas con IA:** la app no tiene ninguna. Si algún día se usan (por ejemplo, para redes), van marcadas como tales, como dicen las condiciones de uso (§10) y la normativa europea de IA.

**Lo que suben las usuarias:** nada. En Badulake no se suben fotos (condiciones §10).

**Cómo mantener esta lista:** cada imagen, dibujo, icono o tipografía nueva se apunta aquí con su origen y licencia antes de publicarla. Si no se sabe la licencia, no se usa.
