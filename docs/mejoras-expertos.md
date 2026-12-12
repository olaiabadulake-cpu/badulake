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

## Para más adelante (no entran ahora)

- Testimonios y fotos de badulakes reales en la portada, cuando los haya (Ana García).
- Revisión del código por otra IA (ChatGPT o Gemini). Usar una IA nueva necesita la aprobación de Jon Telletxea. Mientras tanto, la revisión la hace Claude en un chat aparte (Matías, Rafa).
- Sugerencias de combinaciones de ropa con IA, quizá de pago (Rafa, Javi).
- Registro de la marca en cada país si Badulake sale de España (Laura Melón).

## Lo que no se cambia

- La personalidad del diseño: menos colores y más orden, pero con carácter.
- Las más de 40 lenguas, los datos en Frankfurt y no guardar la edad.
