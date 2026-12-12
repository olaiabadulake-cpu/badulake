# Mejoras de los expertos (12/12/2026)

OlaIA reunió todos los consejos de las entrevistas con expertos en un documento: «Badulake: mejoras y consejos de las entrevistas con expertos» (https://claude.ai/artifact/74kkmqzkAveQtjpSH1T2CR). Es la lista de trabajo para terminar la app.

La conversación maestra repartió cada mejora en una subtarea, siguiendo la numeración del plan maestro. Las subtareas cuelgan de la tarea a la que pertenecen y no hay números nuevos. Cada chat de tarea comprueba antes de tocar nada si la mejora ya está hecha.

## Orden y reparto

| Orden | Subtarea | Qué entra | Quién lo pidió | Modelo · intensidad | Espera algo |
|---|---|---|---|---|---|
| 1 | **22.1 Pruebas automáticas** | Pruebas que hacen solas lo que hoy OlaIA hace a mano: registrarse, crear un badulake, apuntarse, lista de espera, borrarse y Modo badulake. Se ejecutan en cada cambio (antes de guardar y en GitHub) y lo bloquean si algo falla. Reglas para los agentes en `AGENTS.md`: dónde va la lógica y que todo cambio lleve sus pruebas | Rafa, Javi | Opus 5.5 · high | No |
| 2 | **14.2 Diseño más claro** | Cabecera con una «B» pequeña y menú fácil de pulsar (desplegable en el móvil). Botones que parezcan botones y etiquetas que no. Zonas de toque de 44 × 44 px. Un color principal y uno secundario, sin pegatinas que tapen texto. Jerarquía clara de títulos y letra legible, nunca sobre dibujos. Portada con una sola idea y un solo botón («¿Te sobra algo? ¿Te falta algo? Badulake»), y lo demás más abajo. Mantener la personalidad: nada de gris y plano | Javi, Daniel, Cristina Miquel, Almudena Barreiro, Matías | Opus 5.5 · high | Fotos: hasta tener fotos con derechos, se deja el hueco preparado |
| 3 | **11.2 Formularios y orientación** | Los formularios (lista de espera, registro, crear badulake) no borran lo escrito si falla un dato y marcan solo el campo que falla. En cada pantalla se ve dónde estás, cómo volver al inicio y cómo salir. Acciones principales abajo, al alcance del pulgar. Ninguna palabra de otra lengua mezclada. Textos más cortos | Javi, Almudena Barreiro | Sonnet 5.5 · medium | No |
| 4 | **6.5 Confianza al apuntarse** | Antes de ir, se ve cuántas personas van y si la organizadora ya ha ido a otros badulakes, sin datos personales | Almudena Barreiro | Sonnet 5.5 · medium | No |
| 5 | **8.5 Repaso de seguridad** | Comprobar con una prueba cada queja de David Pardo: datos de más en las respuestas, contraseñas por defecto, HTTPS, correos verificados, correos ajenos visibles, indexación en Google, letra ampliable, contraste y texto en imágenes. Buscar claves expuestas en el código y en GitHub. Revisar los datos que se piden y quitar los que sobren. Revisión de seguridad de Vercel. Una IA hace de auditora externa. Lista de proveedores (europeos o de EE. UU.) en `privacidad.md` | David Pardo, Laura Lacarra, Ruth del Campo, Rafa, Javi | Opus 5.5 · high | No |
| 6 | **12.1 Textos legales completos** | Aviso legal con titular (nombre, NIF, dirección y contacto). Condiciones de uso serias que expliquen cómo funciona. Revisión de cookies. Normas de fotos (derechos e imágenes de IA marcadas). Canal de denuncias y moderación (Ley de Servicios Digitales), apoyado en lo que ya hace la Tarea 13 | Laura Melón | Sonnet 5.5 · medium | Datos del titular de EITB (vía Iñako) y Asesoría |
| 7 | **15.2 Que la encuentren** | `sitemap.xml` y `robots.txt` (sin indexar las fichas de los badulakes), títulos y descripciones por página e idioma, datos estructurados y textos con lo que busca la gente («intercambio de ropa»…). Medir la conversión sin cookies: visitas → cuentas → apuntadas → asistentes | Ana García, Javi | Sonnet 5.5 · medium | No |
| 8 | **16.2 Rapidez en el móvil** | Medir lo que tarda cada página en el móvil y dejarla por debajo de 2–3 segundos | Laura Lacarra, Ruth del Campo | Sonnet 5.5 · low | No |
| 9 | **19.1 Lógica al código** | Pasar al código de la app la lógica de cupo, lista de espera, fechas, inscripciones y cancelaciones. En la base de datos quedan las reglas de seguridad y un último candado para el cupo (la prueba de 120 personas a la vez) | Rafa, Javi | Opus 5.5 · high | Las pruebas de la 22.1 tienen que estar hechas antes |
| 10 | **7.2 Recorrido de la usuaria** | Daniel no hizo ningún informe escrito: el «informe de cinco pasos» solo se menciona en la grabación. Por eso, cuando estén hechas la 14.2 y la 11.2, Claude repasa el recorrido con lo que Daniel dijo en la grabación (la gente no lee, no entendían qué es Badulake, botones que no responden, cuándo y para qué necesita la app). Para comprobarlo, simula a usuarias nuevas que entran desde la portada, como propuso Rafa | Daniel Torres Burriel, Rafa | Opus 5.5 · medium | Después de la 14.2 y la 11.2 |

## Puntos añadidos tras repasar las grabaciones (12/12/2026, noche)

La conversación maestra volvió a repasar todas las transcripciones de Riverside y encontró puntos que no estaban en la lista. Van en la subtarea que les toca, sin números nuevos. El estado de cada uno está en la columna de la derecha.

| Subtarea | Punto | Quién lo pidió | Estado |
|---|---|---|---|
| 8.5 | Datos sensibles cifrados (por ejemplo, la dirección de las casas), o justificar por escrito por qué basta con lo que hay | Ruth del Campo, Laura Lacarra | Justificado en `seguridad.md` §21.2 (D-065); cifrar la dirección queda como propuesta |
| 8.5 | Verificación en dos pasos para las cuentas de las usuarias, si Supabase lo permite sin cuenta nueva ni pago | Ruth del Campo, Laura Lacarra | Hecho, gratis (D-065) |
| 8.5 | Copias de seguridad de las dos bases de datos y una prueba de recuperación en la copia | Laura Lacarra, Ruth del Campo | Necesita el plan Pro de Supabase: pendiente de OlaIA y Adrián (§21.3) |
| 8.5 | Contraseñas que no se adivinen probando: límite de intentos y rechazar contraseñas filtradas («leaked password protection») si es gratis. Comprobar que el límite de D-023 cubre registro y lista de espera ante muchos bots a la vez | Ruth del Campo, Matías | Revisado (§21.4): las filtradas, solo con Pro; lista de espera ante bots, CAPTCHA con cuenta de Cloudflare (pendiente); subir el límite de Supabase antes de abrir |
| 8.5 | Que nadie mande correos haciéndose pasar por Badulake: SPF, DKIM y DMARC de badulake.app (D-054) | Ruth del Campo | Revisado (§21.5): faltan SPF `-all` y DMARC `p=reject`; petición para Sistemas preparada, sin enviar |
| 8.5 | Regla en `AGENTS.md`: revisar la seguridad en cada cambio | Conversación maestra | Redactada (§21.6); la pega OlaIA |
| 12.1 (con la Tarea 13) | Filtro de tacos e insultos antes de publicar, en los textos que escriben las usuarias (badulakes y perfil), en las lenguas principales | David Pardo | Hecho en los badulakes (D-066); el perfil no tiene textos libres |
| 12.1 (con la 11.2) | Aviso corto de privacidad junto al botón de registro y de lista de espera: qué datos, para qué, dónde se guardan, a quién se mandan, con enlace a la política | Laura Melón, Laura Lacarra | Hecho, 44 lenguas (D-066) |
| 12.1 | Nombrar en las condiciones la ley de consumidores y usuarios | Laura Melón | Hecho, a confirmar por la Asesoría (D-066) |
| 14.2 | Selector de idioma más discreto en la cabecera y fácil de usar entre más de 40 lenguas | Javi, Adrián | Hecho (D-067) |
| 14.2 | Derechos de las imágenes, dibujos y letras de la app, con la licencia de cada uno en los docs | David Pardo | Hecho: `licencias.md` (D-067); falta la cesión del logo cuando lo entregue LIN3S |
| 11.2 | Sacar al sistema de traducciones todos los textos escritos directamente en el código | Rafa | Hecho (D-068) |
| 15.2 | Además de «intercambio de ropa», frases de búsqueda sociales como «plan con amigas» | Ana García | Hecho en las 44 lenguas (D-069) |
| 16.2 | Prueba de que la app aguanta si crece mucho (carga en la copia, apoyada en `docs/carga.md`) | Laura Lacarra, Ruth del Campo | Hecho (D-070, `carga.md` §3.c): encontró y arregló un fallo con miles de badulakes |

## Para más adelante (no entran ahora)

- Testimonios y fotos de badulakes reales en la portada, cuando los haya (Ana García).
- Revisión del código por otra IA (ChatGPT o Gemini). Usar una IA nueva necesita la aprobación de Jon Telletxea. Mientras tanto, la revisión la hace Claude en un chat aparte (Matías, Rafa).
- Sugerencias de combinaciones de ropa con IA, quizá de pago (Rafa, Javi).
- Registro de la marca en cada país si Badulake sale de España (Laura Melón).
- Página de opiniones en Trustpilot y un espacio para vídeos de influencers, con su permiso (Ana García).
- Contrastar también el diseño con otra IA; como cualquier IA nueva, necesita la aprobación de Jon Telletxea (Cristina Miquel).
- Que las ideas de ropa con IA cumplan la ley europea de IA, y no atar la app solo a la ropa (Matías).

## Lo que no se cambia

- La personalidad del diseño: menos colores y más orden, pero con carácter.
- Las más de 40 lenguas, los datos en Frankfurt y no guardar la edad.
