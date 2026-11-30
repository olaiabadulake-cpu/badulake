# Política de privacidad

> **BORRADOR para revisión de la Asesoría Jurídica de EITB — no es un texto definitivo.**
> Describe lo que la app hace de verdad hoy (comprobado en el código y en la base de datos; ficha completa en `docs/privacidad.md`, Tarea 9). Los huecos **[A COMPLETAR POR ASESORÍA]** son datos que Claude no conoce con certeza. Redactado el 19/11/2026 (Tarea 12).

## Dudas para la Asesoría

- **Analítica (Tarea 15):** Vercel Web Analytics se usa sin cookies, sin guardar IP ni datos personales (según Vercel). ¿Confirmáis que, así, no hace falta consentimiento ni banner, y que basta decirlo en esta política y en la de cookies (interés legítimo en medir el uso)? Si Vercel cambiase y empezase a guardar identificadores, habría que pedir consentimiento.
- Datos del responsable, del delegado de protección de datos (DPD) y correo para ejercer derechos.
- ¿Confirmáis las bases legales? Consentimiento (lista de espera), contrato o petición de la persona (cuenta, badulakes, inscripciones) e interés legítimo (comprobar la mayoría de edad y proteger a la comunidad). Ver apartado 3.
- Supabase y Vercel son empresas de EE. UU. aunque los datos estén en Frankfurt: ¿bastan sus acuerdos de tratamiento y el Marco de Privacidad UE-EE. UU. o las cláusulas tipo? ¿Valen los planes gratuitos para un servicio de EITB, o hace falta contrato firmado? (Decisión D-014 prevé pasar Vercel a un plan de pago.)
- Plazos de conservación (apartado 6): ¿os parecen bien? Falta decidir qué hacer con cuentas que nunca se usan (idea: borrarlas a los 2 años avisando antes).
- ¿Hace falta una evaluación de impacto (EIPD)? Se guardan direcciones de casas particulares, aunque se borran al día siguiente del badulake.
- Autoridad de control: se cita la AEPD; ¿corresponde también o en su lugar la Agencia Vasca de Protección de Datos, por ser EITB un ente público vasco?
- Denuncias y suspensión de cuentas (Tarea 13, D-027): ya están en los apartados 2, 3, 4 y 6. ¿Confirmáis la base legal y los plazos (denuncias: 30 días tras el badulake; suspensiones: hasta que se levanten o se borre la cuenta)? ¿Debe la persona suspendida poder saber el motivo y reclamar? Hoy no recibe el motivo ni hay un procedimiento o botón: solo puede escribir al correo de contacto. ¿Se le debe contar qué se le reprocha, sin revelar quién denunció? El proveedor de envío de correos (Resend, servidores en la UE, Tarea 10) ya está en el apartado 5.
- Si EITB graba badulakes para la docuserie, hará falta un aviso de grabación y cesión de imagen aparte; no está contemplado aquí.

## 1. Quién es el responsable de tus datos

- Responsable: **EITB (Euskal Irrati Telebista)** — razón social, NIF y domicilio: **[A COMPLETAR POR ASESORÍA]**
- Correo para asuntos de privacidad y para ejercer tus derechos: **[A COMPLETAR POR ASESORÍA]**
- Delegado de protección de datos: **[A COMPLETAR POR ASESORÍA]**

Cumplimos el Reglamento General de Protección de Datos (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD).

## 2. Qué datos guardamos y para qué

Guardamos lo mínimo. **No pedimos ni guardamos** tu nombre, teléfono, foto ni fecha de nacimiento.

- **Lista de espera.** Tu correo, tu zona o barrio, el idioma en que quieres el aviso, y cuándo diste tu permiso y cuándo te apuntaste. Para avisarte del lanzamiento de Badulake.
- **Tu cuenta.** Tu correo y tu contraseña (cifrada: nadie puede leerla), tu idioma y la fecha en que se comprobó que eres mayor de edad. Para que puedas entrar y usar la app. Nuestro proveedor de cuentas guarda además las sesiones abiertas, con la dirección IP y el navegador, solo para mantener tu sesión y proteger tu cuenta.
- **Si entras con Google.** Google nos dice tu correo, que está verificado y un código de tu cuenta de Google (para reconocerte la próxima vez). También nos manda tu nombre y tu foto, pero **los tiramos antes de guardar nada**. Google no nos dice tu edad: la primera vez te pedimos la fecha de nacimiento, igual que al crear la cuenta con correo, y tampoco la guardamos. Si no la confirmas, la cuenta se borra sola en 24 horas.
- **Tu fecha de nacimiento.** Solo se usa en el momento de crear la cuenta para comprobar que tienes 18 años o más. La base de datos la borra antes de guardar la cuenta: **no queda guardada**.
- **Los badulakes que organizas.** Título, descripción, fecha y hora, zona o barrio, número de plazas, estado (borrador o publicado) y la dirección exacta. Para que otras personas lo encuentren y puedan ir.
- **Los badulakes a los que te apuntas.** Cuál y cuándo, y si entraste desde la lista de espera. Para reservarte la plaza, no pasarnos del cupo, enseñarte la dirección y avisarte.
- **Las listas de espera de los badulakes.** Si un badulake está completo, en qué lista estás y desde cuándo. Para darte la plaza que se libere, por orden de llegada, y decirte qué puesto tienes.
- **Haber ido a un badulake.** Para organizar un badulake hay que haber ido antes a uno. Guardamos solo que ya puedes organizar (por haber ido o por permiso del equipo) y desde cuándo, sin enlace al badulake al que fuiste. Para que se cumpla esa regla.
- **El día del badulake.** Si quien organiza usa el «Modo badulake»: el nombre (o apodo) que escribe a mano para reconocerte, si has venido, cuántos objetos has aportado por tipo (ropa, calzado, accesorios y otros) y tu turno en los sorteos de ese día. Para ordenar el intercambio. Solo lo ve quien organiza; tú ves solo tu turno.
- **Datos técnicos de seguridad.** Un contador de intentos (entrar, crear cuenta, apuntarse) que usa solo una huella cifrada de tu conexión y vive unos minutos en la memoria del servidor; y los registros técnicos del servidor, que solo guardan códigos de error, nunca correos ni direcciones.
- **Denuncias y suspensiones.** Si denuncias un badulake, guardamos qué badulake, el motivo que elijas, el texto opcional de hasta 300 letras que escribas y quién denuncia (un código de tu cuenta, no tu nombre). Si una cuenta incumple las condiciones y se suspende, guardamos que está suspendida y desde cuándo. Es para atender quejas, ocultar badulakes y proteger a la comunidad. No escribas datos personales de nadie en el texto de una denuncia.
- **Lo que escribas tú.** La descripción de un badulake es texto libre (el título se forma solo con el barrio, la ciudad y la provincia que indicas). **No escribas datos personales tuyos ni de otras personas** (teléfonos, apellidos, datos de salud…): se verían por las demás personas con cuenta.

No usamos analítica, publicidad ni perfiles, ni tomamos decisiones automáticas sobre ti.

### Lista de interés «VIP» y «BaduCoins» (Tarea 17)

Puedes marcar, si quieres, que te interesan dos ideas que **hoy no existen y no cuestan nada**: VIP y BaduCoins. Guardamos solo la opción marcada y la fecha, para saber cuánto interés hay. Solo tú la ves y la puedes quitar cuando quieras; el equipo solo ve el número total. Base legal propuesta: tu consentimiento (art. 6.1.a RGPD), que puedes retirar en cualquier momento. **Pendiente de la Asesoría:** confirmar esta base y, si algún día hubiera cobros, una nueva versión de esta política.

## 3. Por qué podemos usar tus datos (bases legales)

- **Lista de espera:** tu consentimiento (artículo 6.1.a del RGPD). Marcas una casilla, sin marcar de antemano, y puedes retirarlo cuando quieras sin que afecte a lo anterior.
- **Cuenta, badulakes e inscripciones:** son necesarios para darte el servicio que pides al usar la app (artículo 6.1.b).
- **Comprobar que eres mayor de edad y proteger a la comunidad** (seguridad, límite de intentos, evitar abusos): nuestro interés legítimo en que solo usen la app personas adultas y en que sea segura (artículo 6.1.f).
- **Denuncias y suspensiones:** nuestro interés legítimo en la seguridad de la comunidad (artículo 6.1.f) y, en parte, el servicio que ofrecemos (artículo 6.1.b).
- Propuesta pendiente de confirmar por la Asesoría Jurídica.

Si no nos das los datos necesarios (por ejemplo, tu correo), no podemos crear tu cuenta.

## 4. Quién ve tus datos

- **Nadie más ve tu correo ni tu perfil.** Ni otras personas usuarias ni quien organiza un badulake.
- Un badulake publicado lo ven las personas con cuenta, **sin la dirección exacta y sin saber quién lo organiza**.
- La **dirección exacta** solo la ven quien organiza y las personas apuntadas. Si te borras, dejas de verla. Si estás en la lista de espera, no la ves hasta que entras.
- Que estás en una **lista de espera**, y tu puesto, solo lo ves tú: ni quien organiza ni las demás personas saben quién espera.
- Quien organiza ve **cuántas** personas se han apuntado, pero **no quiénes**.
- Las **denuncias** solo las ve el equipo de Badulake, desde un panel que no enseña quién denuncia, quién organiza, ni correos ni la dirección exacta. Ni la persona denunciada ni las demás personas usuarias ven quién ha denunciado.
- Tampoco vemos tus datos de forma rutinaria: el equipo de Badulake solo accede a ellos, con acceso restringido, para atender una petición tuya, resolver una denuncia o cumplir la ley.
- **No vendemos ni cedemos tus datos** con fines comerciales.

## 5. Quién más interviene (encargados del tratamiento) y transferencias

Para dar el servicio usamos estas empresas, que tratan los datos por encargo de EITB y con contrato de encargo (acuerdo de tratamiento de datos):

- **Supabase** (Supabase Inc., EE. UU.): base de datos y cuentas. Los datos están en **Frankfurt (Alemania, Unión Europea)**.
- **Vercel** (Vercel Inc., EE. UU.): publica la web y ejecuta la parte del servidor (formularios, sesiones), configurada para trabajar en **Frankfurt**. La red que sirve las páginas está repartida por el mundo y atiende desde el punto más cercano a ti, pero sin guardar tus datos personales.
- **Google** (Google Ireland Ltd., Irlanda; y Google LLC, EE. UU.): solo si eliges «Continuar con Google». Comprueba quién eres en su propia página y nos dice tu correo. Google sabe que has entrado en Badulake y cuándo, según su propia política de privacidad; nosotros no le enviamos nada más. **[A CONFIRMAR POR ASESORÍA: papel de Google (responsable independiente del inicio de sesión) y transferencia]**
- **GitHub** (Microsoft): guarda el código de la app. **No guarda datos de personas.**

Aunque los datos estén en la UE, Supabase y Vercel son empresas estadounidenses, por lo que podría haber acceso desde fuera de la UE (transferencia internacional). Se apoyan en las garantías previstas por el RGPD: **[A CONFIRMAR POR ASESORÍA: Marco de Privacidad UE-EE. UU. y/o cláusulas contractuales tipo]**.

Para saber cuánta gente visita la web y de dónde viene (por ejemplo, desde Instagram o Facebook), Vercel mide las visitas con su herramienta **Vercel Web Analytics**, **sin cookies** y sin seguirte por otras webs. Guarda qué página se visita, desde qué web o red social llega, el país, y el tipo de dispositivo, navegador y sistema; no guarda tu dirección IP ni te identifica (según Vercel, distingue visitas con un código que cambia cada día). No hay más empresas ni scripts externos: ni publicidad, ni píxeles de redes sociales, ni mapas. Las letras de la web se sirven desde la propia web.

- **Resend** (Plus Five Five Inc., EE. UU.): envía los correos de tu cuenta (confirmar el registro y cambiar la contraseña). Recibe tu correo y el mensaje, y trabaja en servidores de la **Unión Europea (Irlanda)**. No mide si abres los correos ni en qué pulsas. **[A CONFIRMAR POR ASESORÍA: acuerdo de tratamiento y transferencia]**

Solo comunicaremos datos a autoridades, jueces y fuerzas de seguridad cuando una ley nos obligue.

## 6. Cuánto tiempo guardamos tus datos

Muchos se borran solos cada noche con una tarea programada:

- **Dirección exacta de un badulake:** al día siguiente de celebrarse, o en el momento en que se cancela.
- **El badulake y quién se apuntó:** 30 días después de su fecha, también si se canceló (margen para quejas o denuncias).
- **Lista de espera de un badulake:** cuando empieza el badulake, cuando sales de ella o cuando entras.
- **Poder organizar** (haber ido a un badulake o permiso del equipo): mientras tengas cuenta.
- **Lo del día del badulake** (nombres escritos, objetos contados y turnos): al día siguiente de celebrarse.
- **Denuncias:** se borran con el badulake denunciado, 30 días después de celebrarse. Una cuenta suspendida se mantiene como suspendida hasta que se levante la suspensión o se borre la cuenta. Si borras tu cuenta, tus denuncias siguen, pero sin el código que te identificaba.
- **Lista de espera del lanzamiento:** al avisarte del lanzamiento y, como mucho, a los 12 meses de apuntarte.
- **Cuenta:** hasta que la borres tú con el botón «Borrar mi cuenta» (o la pidas por correo). **Huella del correo de una cuenta suspendida y borrada:** 12 meses. Si no usas la sesión en 90 días, se cierra y tendrás que entrar de nuevo.
- **Registro de accesos de la cuenta** (con IP): 30 días.
- **Contador de intentos:** no se guarda; vive unos minutos en la memoria del servidor.
- Después, los datos se mantienen bloqueados solo el tiempo que la ley exija para posibles responsabilidades. **[A CONFIRMAR POR ASESORÍA]**

## 7. Tus derechos y cómo ejercerlos

Puedes pedirnos:

- **Acceso:** saber qué datos tuyos tenemos.
- **Rectificación:** corregir datos incorrectos.
- **Supresión:** que borremos tus datos.
- **Oposición:** que dejemos de usarlos por nuestro interés legítimo.
- **Limitación:** que los congelemos mientras se aclara una duda.
- **Portabilidad:** llevarte los que nos diste en un formato legible.
- **Retirar tu consentimiento** (lista de espera) en cualquier momento.

**Cómo:** escribe a **[A COMPLETAR POR ASESORÍA: correo]**, indicando qué quieres y con qué correo te registraste. Si hace falta, te pediremos que confirmes que eres tú. Responderemos en **un mes** como máximo (ampliable por la ley en casos complejos). Es gratis.

**Supresión sin esperar:** en «Tu cuenta» hay un botón **«Borrar mi cuenta»** que borra al momento tu cuenta y tus datos (perfil, apuntes, listas de espera, «Me interesa», badulakes que organizas y sus direcciones). Si organizas un badulake con gente apuntada, se cancela antes y se les avisa. Tus denuncias se quedan, sin nada que te identifique. Si tu cuenta estaba suspendida, guardamos solo una huella cifrada de tu correo (no se puede leer) durante 12 meses para que no se pueda volver a crear la cuenta **[A CONFIRMAR POR ASESORÍA: base legal y plazo]**. También puedes cambiar tu contraseña o recuperarla si la olvidas.

## 8. Si no estás conforme

Si crees que no hemos respetado tus derechos, puedes reclamar ante la **Agencia Española de Protección de Datos** (www.aepd.es) **[A CONFIRMAR POR ASESORÍA: o ante la Agencia Vasca de Protección de Datos]**. Antes, nos encantará que nos escribas para solucionarlo.

## 9. Menores de edad

Badulake es **solo para personas mayores de 18 años**. Para crear una cuenta hay que declarar la fecha de nacimiento y, si no tienes 18, no se crea. Si descubrimos que una cuenta es de una persona menor, la cerraremos y borraremos sus datos. Si sabes de alguien menor usando la app, avísanos.

## 10. Seguridad

Aplicamos medidas técnicas para proteger tus datos: la base de datos solo permite a cada persona ver lo suyo (reglas por filas en todas las tablas, comprobadas con pruebas de ataque), las contraseñas se guardan cifradas, la conexión va cifrada (https), la web tiene cabeceras de seguridad y hay un límite de intentos contra abusos. Detalle técnico en `docs/seguridad.md`.

## 11. Cookies

Solo usamos cookies técnicas, que no necesitan tu permiso. La medida de visitas (Vercel Web Analytics) no usa cookies. Están explicadas en la [Política de cookies](politica-cookies.md).

## 12. Cambios en esta política

Si cambia algo importante, lo avisaremos en la web y, si hace falta, te pediremos de nuevo tu permiso. Siempre estará publicada la versión vigente. Fecha de esta versión: **[A COMPLETAR POR ASESORÍA]**.
