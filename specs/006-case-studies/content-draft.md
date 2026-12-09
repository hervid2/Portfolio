# Spec 006 — Case study content draft (EN)
Status: v0.5 — EN approved by Hernán (2026-12-07, OQ-006-01); all gaps answered (Rounds 1–2);
ES (§3) approved by Hernán (2026-12-07); clarification fixes CL-01, CL-02, CL-10, CL-11, CL-12,
CL-25, CL-26 applied and approved by Hernán (2026-12-07, "recomendadas"); v0.5: T-02a US
spelling in FlyWorkFlow mistake 3 ("colour" → "color"), approved by Hernán (2026-12-07; spec
v1.1) · Date: 2026-12-07

Data representation (spec §6, CL-14): plain text only. Backticks below mark identifiers for the
reader of this draft; the data records drop them and render the words as plain text.

Drafted from the project repos (ASM-006-01), read on 2026-12-07, plus Hernán's own answers:
- FlyWorkFlow: `README.md` [FW-R], `docs/roadmap.md` [FW-RM] of `hervid2/flyworkflowapp`.
- Slicing Edge: `README.md` [SE-R], `docs/engineering/ROADMAP.md` [SE-RM], `CHANGELOG.md` [SE-CL]
  of `hervid2/Slicing-edge-e-commerce`.
- [H] Hernán's answers in the spec interview (2026-12-07, Rounds 1 and 2).
- [CV] Hernán's CV (EN, ATS version, supplied 2026-12-07): project dates and solo work.

Each claim carries its source tag. **`[GAP]`** marks something the sources do not say: Hernán
fills it in or the sentence is dropped (OQ-006-02). Nothing here was invented to fill a gap.
The ES text (§3) was written after the EN text was approved (OQ-006-01).

---

## 1. FlyWorkFlow

**Title:** FlyWorkFlow: incident management for construction sites

**Summary (meta description base, ≤ 160 chars):** How I took a mock-data frontend to a
multi-tenant product on Next.js, NestJS on AWS Lambda and PostgreSQL, one documented iteration at
a time.

### Problem
Construction teams need to report issues where they happen, move them through approval and
resolution, and see how the project is doing without chasing spreadsheets [FW-R]. FlyWorkFlow
started as a technical test: a frontend running on static mock data, with hardcoded owners and
projects and filters that did not filter [H; FW-RM Phase 2: F2.4, F2.6]. I rebuilt it as a full
personal project: authentication, tenant isolation, file uploads and a production deployment,
built so that every decision could be read back later [H; FW-R; FW-RM header].

### My role
I designed, built and deployed the whole system: the Next.js frontend, the NestJS API, the
PostgreSQL data model, the AWS SAM infrastructure and the CI/CD pipelines [FW-R tech stack, CI/CD],
alone, from June to October 2026 [H; CV]. I worked in short iterations, one branch each, and
wrote the reasoning for every one in the roadmap, including the approaches that did not work
[FW-R "Engineering notes"; FW-RM header].

### Decisions and why
1. **A serverless API on AWS Lambda, and what that changed.** The NestJS API runs as a container
   image on Lambda behind API Gateway, deployed with SAM on pushes to `main` that touch the
   backend [FW-R Architecture, CI/CD], and the platform shaped the design: instances share no
   memory, so failed logins are counted in Postgres, where every instance sees the same number,
   and an in-memory rate limiter only holds per instance, so its real ceiling is the limit times
   the number of instances; the account's Lambda concurrency quota of 10 is what bounds it today
   [FW-R Architecture; FW-RM F9.4, out-of-band `fix/reserved-concurrency-optional`].
2. **Uploads never pass through the API.** The API presigns a PUT with the file size inside the
   signature, the browser writes straight to S3, and the API then asks S3 what actually arrived
   and records that type and size, not the ones the client declared. Reads go out as short-lived
   signed GETs [FW-R Architecture]. Why: the API never handles file bytes and never trusts
   client-declared metadata [FW-R Architecture: "Uploads never pass through Lambda"; FW-RM F9.4].
3. **Migrations run before the new image.** The deploy applies Prisma migrations first, because
   they are additive and the running image keeps working against the new schema while the new one
   rolls out [FW-R Architecture].
4. **Sessions that survive a stolen token.** A fifteen-minute JWT plus a rotating refresh token,
   stored hashed on the server and sent in an `httpOnly` cookie; presenting an already-rotated
   token revokes every session of that user, and ten failed logins lock the account for fifteen
   minutes [FW-R Architecture, Live demo; FW-RM F9.4].
5. **Three alarms, one per blind spot.** One structured log line per request with a correlation id,
   and an alarm for each failure surface the others cannot see: Lambda errors, API Gateway 5xx and
   handled 500s from the application's own logs [FW-R Architecture; FW-RM F9.3].

### Mistakes and how I solved them
1. **An upload URL taken on the client's word.** After an upload, the browser told the server which
   URL it had written to, and nothing tied that value to the key just signed. It was rendered in
   the gallery and parsed back into an S3 key on delete, which allowed both stored XSS and deletes
   across tenants. The fix pins the origin and key prefix, persists a URL derived from the key, and
   re-derives the key on delete instead of trusting the stored row [FW-RM F9.4].
2. **An accessibility audit that audited nothing.** The axe suite passed 12 of 12, signed in as the
   superadmin, whose organization has no data by design: every page was rendering its empty state.
   The Core Web Vitals run gave it away by naming empty-state elements as the LCP. Re-pointed at an
   organization with real data, the same suite failed at once, and the failures were fixed [FW-RM
   F9.7]; the seed later gained documents and audit history, so the last two empty pages could be
   audited too [FW-RM out-of-band `feat/seed-documents-and-audit-history`]. Lesson: a green
   audit is worth exactly as much as the DOM it ran against.
3. **Contrast fixed per color, not per pair.** Darkening the secondary text color fixed 154 uses
   and broke the one on the dark top bar; the dark surfaces got their own token, and priority chips
   moved from colored text on a tint to text that passes on its background [FW-RM F9.7].
4. **Seven fixes between the first failed deploy and the first verified upload.** One example: the
   deploy stayed red for several iterations because an unset optional secret became an empty `AlarmEmail=` argument
   that the SAM CLI rejects before reaching AWS; three attempts went into permissions first. Another:
   the first real incident creation in production answered 409 because the next incident number was
   taken from the newest row, not the highest number, and seeded data broke that assumption; the
   test double agreed with the bug by construction [FW-R "Getting to production"; FW-RM out-of-band
   fixes].

### Result
FlyWorkFlow is live: a Next.js app on Vercel and a NestJS API on AWS Lambda with PostgreSQL,
with demo accounts and fictional data [FW-R]. It ships a geolocated incident map, an analytics
dashboard with CSV and BI exports, an approval workflow, an audit log, media on S3 and
multi-tenant roles, in Spanish and English and down to phone width [FW-R "What it does"]. CI runs
lint, type check, unit tests and a Playwright suite against a real backend and an ephemeral
PostgreSQL, including a WCAG 2.1 AA audit and Core Web Vitals budgets [FW-R Tests, CI/CD].

**Sources:** repository · README · roadmap (`docs/roadmap.md`) · interactive architecture page
(OQ-006-04 (a)).

---

## 2. Slicing Edge

**Title:** Slicing Edge: e-commerce with an AI shopping assistant

**Summary (meta description base, ≤ 160 chars):** A full stack monorepo store for premium kitchen
knives: Stripe Checkout, Auth.js with Google, and an AI assistant that calls server-side tools.

### Problem
A premium kitchen-knife store needs what a real shop needs: a catalog with search, a cart that
works for guests and signed-in users, payments, order tracking, transactional email and an admin
panel [SE-R Features]. On top of that, the store adds an AI assistant that can search products,
recommend by category and track an order [SE-R Features]. It is a personal project with no
real users, not affiliated with any real brand, and Stripe runs in test mode: the payment flow is
real, the money is not [H; SE-R License].

### My role
I built the monorepo end to end, alone, from February to June 2026 [H; CV]: the Next.js 15
storefront, the Fastify 5 API, the shared Prisma and Zod packages, the email templates and the
deployment pipeline to Vercel and Railway [SE-R Tech Stack, Monorepo Structure, CI/CD]. The work
followed a 25-day implementation roadmap that started from a gap analysis of what was already
built [SE-RM].

### Decisions and why
1. **One Turborepo monorepo.** With no real users and no separate teams, one repository was the
   simplest shape: one pipeline, and the Prisma client and Zod schemas shared from `packages/`
   instead of copied between storefront and API [H; SE-R Monorepo Structure].
2. **Orders are created by the Stripe webhook, not by the redirect.** Checkout redirects to Stripe,
   and the order is created when the webhook confirms the payment [SE-R Features]. The goal was to
   simulate a transaction as realistically as possible, so the order follows Stripe's real flow
   instead of trusting the browser's return from the redirect [H].
3. **AI tools run on the server only.** The assistant uses Llama 3.3 70B on Groq with a tool-use
   pattern on the server, so the Groq key never reaches the browser and the model reaches data
   only through three tools: search, recommend and track an order [SE-R Tech Stack: "server-side
   only", Features; SE-CL Day 13], and it has its own rate limit [SE-RM Day 13]. I picked Groq
   because its free tier and API made it easy to integrate, on my AI assistant's suggestion [H].
4. **Distributed rate limiting.** Rate limiting moved to Upstash Redis because an in-memory counter
   does not hold across instances [SE-CL Day 19: "for distributed environments"].
5. **Images on Railway instead of Cloudinary.** Product images were first uploaded to Cloudinary
   [SE-RM Day 3]. I was already paying for Railway, so on a personal budget it was simpler to
   store them with the API there, on a mounted volume so they survive redeploys, served as static
   files [H; SE-CL Unreleased].

### Mistakes and how I solved them
1. **A misleading login error.** When the database was unreachable from Vercel, Auth.js reported a
   configuration error and the login page showed "Invalid email or password". It now shows
   "Sign-in is temporarily unavailable", and the deploy guide now documents the two Railway
   database URLs: internal for the API, public for Vercel and local commands [SE-CL Unreleased].
2. **Order tracking that missed signed-in users.** Tracking only matched the guest email; the query
   now checks the guest email or the user's email [SE-CL Day 22].

### Result
Slicing Edge is live on Vercel with its API on Railway [SE-R]. It covers the full shop flow,
guest and signed-in checkout with Stripe, Google sign-in, wishlist, reviews, an admin panel with
metrics, transactional email and the AI assistant [SE-R Features]. A GitHub Actions pipeline runs
tests, builds, deploys the API and the web, and ends with a smoke test [SE-R CI/CD], and a
Playwright suite covers guest and signed-in checkout, admin flows and the chatbot [SE-CL Day 22].

**Sources:** repository · README · roadmap (`docs/engineering/ROADMAP.md`) · changelog.

---

## 3. ES translation (approved by Hernán, 2026-12-07; CL fixes approved 2026-12-07)
Same structure and sources as §1 and §2; source tags are omitted here. Technical terms kept in
English where a Spanish-speaking developer would use them (webhook, rate limit, monorepo); "deploy"
is translated as "despliegue" / "redespliegue" (CL-12). The app's own UI messages are quoted in
English, as the app shows them, with a translation in parentheses (CL-12).

### 3.1 FlyWorkFlow

**Título:** FlyWorkFlow: gestión de incidencias para obras de construcción

**Resumen:** Cómo llevé un frontend con datos de prueba a un producto multi-tenant con Next.js,
NestJS en AWS Lambda y PostgreSQL, una iteración documentada a la vez.

#### Problema
Los equipos de obra necesitan reportar los problemas donde ocurren, moverlos por aprobación y
resolución, y ver cómo va el proyecto sin perseguir hojas de cálculo. FlyWorkFlow empezó como una
prueba técnica: un frontend con datos de prueba estáticos, con responsables y proyectos fijos en
el código y filtros que no filtraban. Lo reconstruí como un proyecto personal completo:
autenticación, aislamiento por organización, subida de archivos y despliegue en producción,
construido para que cada decisión se pudiera releer después.

#### Mi rol
Diseñé, construí y desplegué todo el sistema: el frontend en Next.js, la API en NestJS, el modelo
de datos en PostgreSQL, la infraestructura con AWS SAM y los pipelines de CI/CD, por mi cuenta, de
junio a octubre de 2026. Trabajé en iteraciones cortas, una rama cada una, y escribí el
razonamiento de cada una en el roadmap, incluidos los enfoques que no funcionaron.

#### Decisiones y por qué
1. **Una API serverless en AWS Lambda, y lo que eso cambió.** La API de NestJS corre como imagen
   de contenedor en Lambda detrás de API Gateway, desplegada con SAM en cada push a `main` que
   toca el backend, y la plataforma moldeó el diseño: las instancias no comparten memoria, así que
   los intentos fallidos de login se cuentan en Postgres, donde todas las instancias ven el mismo
   número, y un rate limiter en memoria solo vale por instancia, así que su techo real es el límite
   multiplicado por el número de instancias; hoy lo acota la cuota de concurrencia de Lambda de la
   cuenta, que es de 10.
2. **Las subidas nunca pasan por la API.** La API prefirma un PUT con el tamaño del archivo dentro
   de la firma, el navegador escribe directo en S3, y luego la API le pregunta a S3 qué llegó
   realmente y guarda ese tipo y tamaño, no los que declaró el cliente. Las lecturas salen como GET
   firmados de corta duración. Por qué: la API nunca maneja los bytes del archivo y nunca confía
   en los metadatos que declara el cliente.
3. **Las migraciones corren antes que la nueva imagen.** El despliegue aplica primero las
   migraciones de Prisma, porque son aditivas y la imagen en ejecución sigue funcionando contra el
   nuevo esquema mientras sale la nueva.
4. **Sesiones que resisten un token robado.** Un JWT de quince minutos más un refresh token
   rotativo, guardado con hash en el servidor y enviado en una cookie `httpOnly`; presentar un
   token ya rotado revoca todas las sesiones de ese usuario, y diez intentos fallidos bloquean la
   cuenta quince minutos.
5. **Tres alarmas, una por cada punto ciego.** Una línea de log estructurada por petición con un
   id de correlación, y una alarma por cada superficie de fallo que las otras no ven: errores de
   Lambda, respuestas 5xx de API Gateway y errores 500 manejados en los logs de la propia
   aplicación.

#### Errores y cómo los resolví
1. **Una URL de subida aceptada bajo palabra del cliente.** Después de subir un archivo, el
   navegador le decía al servidor en qué URL había escrito, y nada ataba ese valor a la clave
   recién firmada. Esa URL se mostraba en la galería y se convertía de vuelta en una clave de S3 al
   borrar, lo que permitía tanto XSS almacenado como borrados entre organizaciones. La corrección
   fija el origen y el prefijo de la clave, guarda una URL derivada de la clave y vuelve a derivar
   la clave al borrar en lugar de confiar en la fila guardada.
2. **Una auditoría de accesibilidad que no auditaba nada.** La suite de axe pasaba 12 de 12, con
   sesión de superadmin, cuya organización no tiene datos por diseño: cada página mostraba su
   estado vacío. La medición de Core Web Vitals lo delató al señalar elementos de estado vacío como
   el LCP. Apuntada a una organización con datos reales, la misma suite falló de inmediato, y los
   fallos se corrigieron; más tarde los datos sembrados sumaron documentos e historial de
   auditoría, así que las dos últimas páginas vacías también se pudieron auditar. Lección: una
   auditoría en verde vale exactamente lo que vale el DOM sobre el que corrió.
3. **Contraste corregido por color, no por par.** Oscurecer el color de texto secundario corrigió
   154 usos y rompió el de la barra superior oscura; las superficies oscuras recibieron su propio
   token, y las etiquetas de prioridad pasaron de texto de color sobre un tinte a texto que cumple
   sobre su fondo.
4. **Siete correcciones entre el primer despliegue fallido y la primera subida verificada.** Un
   ejemplo: el despliegue estuvo en rojo durante varias iteraciones porque un secreto opcional sin
   definir se convertía en un argumento vacío `AlarmEmail=` que la CLI de SAM rechaza antes de
   llegar a AWS; tres intentos se fueron primero en revisar permisos. Otro: la primera creación
   real de una incidencia en producción respondió 409 porque el siguiente número se tomaba de la
   fila más reciente, no del número más alto, y los datos sembrados rompían esa suposición; el
   doble de prueba coincidía con el bug por construcción.

#### Resultado
FlyWorkFlow está en producción: una app en Next.js en Vercel y una API en NestJS en AWS Lambda con
PostgreSQL, con cuentas demo y datos ficticios. Incluye un mapa de incidencias geolocalizadas, un
dashboard analítico con exportación a CSV y a herramientas de BI, un flujo de aprobación, un
historial de auditoría, archivos en S3 y roles multi-tenant, en español e inglés y hasta el ancho
de un teléfono. El CI corre lint, chequeo de tipos, pruebas unitarias y una suite de Playwright
contra un backend real y un PostgreSQL efímero, con una auditoría WCAG 2.1 AA y presupuestos de
Core Web Vitals.

**Fuentes:** repositorio · README · roadmap (`docs/roadmap.md`) · página interactiva de
arquitectura.

### 3.2 Slicing Edge

**Título:** Slicing Edge: e-commerce con un asistente de compras con IA

**Resumen:** Tienda full stack en monorepo para cuchillos de cocina premium: Stripe Checkout,
Auth.js con Google y un asistente de IA que usa herramientas del servidor.

#### Problema
Una tienda de cuchillos de cocina premium necesita lo que necesita una tienda real: un catálogo
con búsqueda, un carrito que funcione para invitados y usuarios con sesión, pagos, seguimiento de
pedidos, correos transaccionales y un panel de administración. Además, la tienda suma un asistente
de IA que puede buscar productos, recomendar por categoría y rastrear un pedido. Es un proyecto
personal sin usuarios reales, sin relación con ninguna marca real, y Stripe funciona en modo de
prueba: el flujo de pago es real, el dinero no.

#### Mi rol
Construí el monorepo de punta a punta, por mi cuenta, de febrero a junio de 2026: la tienda en
Next.js 15, la API en Fastify 5, los paquetes compartidos de Prisma y Zod, las plantillas de
correo y el pipeline de despliegue a Vercel y Railway. El trabajo siguió un roadmap de implementación de 25
días que partió de un análisis de brechas de lo que ya estaba construido.

#### Decisiones y por qué
1. **Un solo monorepo con Turborepo.** Sin usuarios reales ni equipos separados, un solo
   repositorio era la forma más simple: un solo pipeline, y el cliente de Prisma y los esquemas de
   Zod compartidos desde `packages/` en lugar de copiados entre la tienda y la API.
2. **Los pedidos los crea el webhook de Stripe, no el redirect.** El checkout redirige a Stripe, y
   el pedido se crea cuando el webhook confirma el pago. La meta era simular una transacción lo más
   realista posible, así que el pedido sigue el flujo real de Stripe en lugar de confiar en el
   regreso del navegador desde el redirect.
3. **Las herramientas de IA corren solo en el servidor.** El asistente usa Llama 3.3 70B en Groq
   con un patrón de tool calling en el servidor, así que la clave de Groq nunca llega al navegador
   y el modelo accede a los datos solo mediante tres herramientas: buscar, recomendar y rastrear un
   pedido, y tiene su propio rate limit. Elegí Groq porque su plan gratuito y su API lo
   hacían fácil de integrar, por sugerencia de mi asistente de IA.
4. **Rate limiting distribuido.** El rate limiting pasó a Upstash Redis porque un contador en
   memoria no se sostiene entre instancias.
5. **Imágenes en Railway en lugar de Cloudinary.** Las imágenes de producto se subían primero a
   Cloudinary. Como ya pagaba Railway, con un presupuesto personal era más simple guardarlas junto
   a la API allí, en un volumen montado para que sobrevivan a los redespliegues, servidas como
   archivos estáticos.

#### Errores y cómo los resolví
1. **Un error de login engañoso.** Cuando la base de datos no era alcanzable desde Vercel, Auth.js
   reportaba un error de configuración y la página de login mostraba "Invalid email or password"
   (correo o contraseña inválidos). Ahora muestra "Sign-in is temporarily unavailable" (el inicio
   de sesión no está disponible temporalmente), y la guía de
   despliegue documenta las dos URLs de base de datos de Railway: la interna para la API y la
   pública para Vercel y los comandos locales.
2. **Un seguimiento de pedidos que no encontraba a los usuarios con sesión.** El seguimiento solo
   comparaba el correo de invitado; la consulta ahora revisa el correo de invitado o el del
   usuario.

#### Resultado
Slicing Edge está en producción en Vercel con su API en Railway. Cubre el flujo completo de la
tienda: checkout como invitado y con sesión usando Stripe, inicio de sesión con Google, lista de
deseos, reseñas, un panel de administración con métricas, correos transaccionales y el asistente
de IA. Un pipeline de GitHub Actions corre las pruebas, construye, despliega la API y la web, y
termina con un smoke test, y una suite de Playwright cubre el checkout como invitado y con sesión,
los flujos de administración y el chatbot.

**Fuentes:** repositorio · README · roadmap (`docs/engineering/ROADMAP.md`) · changelog.
