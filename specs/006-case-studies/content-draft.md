# Spec 006 — Case study content draft (EN)
Status: v0.2 — EN structure approved by Hernán (2026-12-07, OQ-006-01); gaps answered except
OQ-006-09 … OQ-006-12 · Date: 2026-12-07

Drafted from the project repos (ASM-006-01), read on 2026-12-07, plus Hernán's own answers:
- FlyWorkFlow: `README.md` [FW-R], `docs/roadmap.md` [FW-RM] of `hervid2/flyworkflowapp`.
- Slicing Edge: `README.md` [SE-R], `docs/engineering/ROADMAP.md` [SE-RM], `CHANGELOG.md` [SE-CL]
  of `hervid2/Slicing-edge-e-commerce`.
- [H] Hernán's answers in the spec interview (2026-12-07, Round 1).
- [CV] Hernán's CV (EN, ATS version, supplied 2026-12-07): project dates and solo work.

Each claim carries its source tag. **`[GAP]`** marks something the sources do not say: Hernán
fills it in or the sentence is dropped (OQ-006-02). Nothing here was invented to fill a gap.
The ES text is written after the EN text is approved (OQ-006-01).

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
   image on Lambda behind API Gateway, deployed with SAM on every push to `main` [FW-R
   Architecture]. I took Lambda on the suggestion of the AI assistant I worked with [H] (wording:
   OQ-006-09), and the platform then shaped the design: instances share no memory, so failed
   logins are counted in Postgres, where every instance sees the same number, and an in-memory rate
   limiter only holds per instance, so reserved concurrency turns its ceiling back into a number
   [FW-R Architecture; FW-RM F9.4].
2. **Uploads never pass through the API.** The API presigns a PUT with the file size inside the
   signature, the browser writes straight to S3, and the API then asks S3 what actually arrived
   and records that type and size, not the ones the client declared. Reads go out as short-lived
   signed GETs [FW-R Architecture]. Why: Lambda payload and time limits are avoided, and the
   server never trusts client-declared metadata [FW-R; FW-RM F9.4].
3. **Migrations run before the new image.** The deploy applies Prisma migrations first, because
   they are additive and the running image keeps working against the new schema while the new one
   rolls out [FW-R Architecture].
4. **Sessions that survive a stolen token.** A fifteen-minute JWT plus a rotating refresh token,
   stored hashed in an `httpOnly` cookie; presenting an already-rotated token revokes every session
   of that user, and failed logins are counted per account in Postgres, where every Lambda instance
   sees the same number [FW-R Architecture; FW-RM F9.4].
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
   F9.7]. Lesson: a green audit is worth exactly as much as the DOM it ran against.
3. **Contrast fixed per colour, not per pair.** Darkening the secondary text colour fixed 154 uses
   and broke the one on the dark top bar; the dark surfaces got their own token, and priority chips
   moved from coloured text on a tint to text that passes on its background [FW-RM F9.7].
4. **Seven fixes between the first failed deploy and the first verified upload.** One example: the
   deploy failed for weeks because an unset optional secret became an empty `AlarmEmail=` argument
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

**Summary (meta description base, ≤ 160 chars):** A full-stack monorepo store for premium kitchen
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
   and the order is created when the webhook confirms the payment [SE-R Features]. Reason pending
   (OQ-006-10).
3. **AI tools run on the server only.** The assistant uses Llama 3.3 70B on Groq with a tool-use
   pattern on the server, so the model never sees keys or the database directly [SE-R Tech Stack:
   "server-side only"], and it has its own rate limit [SE-RM Day 13]. I picked Groq because its
   free tier and API made it easy to integrate, on my AI assistant's suggestion [H].
4. **Distributed rate limiting.** Rate limiting moved to Upstash Redis because an in-memory counter
   does not hold across instances [SE-CL Day 19: "for distributed environments"].
5. **Images on Railway instead of Cloudinary.** Product images were first uploaded to Cloudinary
   [SE-RM Day 3]. I was already paying for Railway, so on a personal budget it was simpler to
   store them with the API there, served as static files [H; SE-CL Unreleased]. Persistence across
   redeploys pending (OQ-006-11).

### Mistakes and how I solved them
1. **A misleading login error.** When the database was unreachable from Vercel, Auth.js reported a
   configuration error and the login page showed "Invalid email or password". It now shows
   "Sign-in is temporarily unavailable", and the deploy guide documents the two Railway database
   URLs (internal for the API, public for Vercel) that caused it [SE-CL Unreleased].
2. **Order tracking that missed signed-in users.** Tracking only matched the guest email; the query
   now checks the guest email or the user's email [SE-CL Day 22].

### Result
Slicing Edge is live on Vercel with its API on Railway [SE-R]. It covers the full shop flow,
guest and signed-in checkout with Stripe, Google sign-in, wishlist, reviews, an admin panel with
metrics, transactional email and the AI assistant [SE-R Features]. A GitHub Actions pipeline runs
tests, builds, deploys the API and the web, and ends with a smoke test [SE-R CI/CD], and a
Playwright suite covers guest and signed-in checkout, admin flows and the chatbot [SE-CL Day 22].
(The assistant is not answering on the live demo today, 2026-12-07 [H]: OQ-006-12.)

**Sources:** repository · README · roadmap (`docs/engineering/ROADMAP.md`) · changelog.
