# Domain model

> Most of the domain is **static typed content** compiled into the frontend
> (`frontend/src/data/*.ts`). The only persisted entity in use is `ContactMessage` (API, MySQL).

## Entities

### Project
- **Description:** A piece of software shown as a card.
- **Key attributes:**
  - `id` (string slug, required)
  - `title` (string, required)
  - `kind` (`ProjectKind`, required — new, FR-016)
  - `description` (`{ en; es }`, required)
  - `stack` (string[], required)
  - `category` (string, required)
  - `imageUrl` (string, required)
  - `previewVideoUrl?`
  - `liveDemoUrl` (string | null)
  - `codeUrl` (string | null)
  - `demoCredentials?` (DemoCredential[])
  - `demoVideoId?` (`{ en; es }`)
  - `caseStudySlug?` (`CaseStudySlug`, FR-013, spec 006; set on FlyWorkFlow and The Slicing Edge)
  - `architectureMapId?` (new, FR-022)
  - `testimonial?` (new, FR-021)
  - Sensitivity: public.
- **Invariants:**
  - `id` is unique.
  - Every bilingual field has both `en` and `es`.
  - `kind` follows BR-006.
  - `caseStudySlug`, if set, references an existing CaseStudy.
- **Data owner / source of truth:** Owner; positioning per BR-006.

### DemoCredential
- **Description:** A public demo account.
- **Key attributes:**
  - `role` (`{ en; es }`)
  - `username` (string | null)
  - `password` (string | null)
  - Sensitivity: public by design (fictional or seeded demo data).
- **Invariants:** Published only if verified by the demo audit (FR-019, BR-008). Spec 001 records
  one owner exception, owner-verified 2026-11-27, no audit login (FlyWorkFlow Super Admin;
  ASM-008 closed).
- **Data owner / source of truth:** Owner. The demo audit (`docs/discovery/demo-audit.md`) is the
  publishing gate; each project's README is informative and may lag (spec 001, OQ-001-06).

### CaseStudy
- **Description:** Long-form narrative of a project (spec 006 §6; type
  `frontend/src/types/caseStudy.ts`, records `frontend/src/data/caseStudies.ts`).
- **Key attributes:**
  - `slug` (`CaseStudySlug` = `"flyworkflow" | "slicing-edge"`, required; equals the path segment)
  - `projectId` (string, required; an existing `Project.id`)
  - `title` (`{ en; es }`; the page H1)
  - `summary` (`{ en; es }`; one sentence under the H1 and the meta description, ≤ 160
    characters (NFC) in each language)
  - `problem`, `role`, `result` (`{ en: string[]; es: string[] }`; one string per paragraph, ≥ 1)
  - `decisions` (`{ title: { en; es }; body: { en: string[]; es: string[] } }[]`, 3–5 items)
  - `mistakes` (same item shape as `decisions`, 2–4 items)
  - `sources` (`{ label: { en; es }; url: string }[]`; public repository / doc URLs, `https://`
    only)
  - Representation: plain text only; a paragraph break is a new array item; no Markdown, no
    HTML.
- **Invariants:**
  - Every field is present in both languages.
  - The slug is unique and URL-safe.
  - Every `caseStudySlug` of a project resolves to a case study, and every case study is
    referenced by its project.
- **Data owner / source of truth:** Owner; drafted from each repo's README, `docs/` and roadmap (ASM-007).

### ArchitectureMap (new)
- **Description:** Interactive architecture diagram of one project.
- **Key attributes:**
  - `id`
  - `projectId`
  - `title` (`{ en; es }`)
  - `nodes`: ArchitectureNode[] — `id`, `kind` (owned | data | external), `label {en;es}`, `sublabel? {en;es}`, `position [x,y]`, `size [w,h]`, `zone?`, `href?`
  - `edges`: ArchitectureEdge[] — `from`, `to`, `label? {en;es}`
  - `views`: ArchitectureView[] — `id`, `label {en;es}`, `focus: nodeId[]`, `note {en;es}`
- **Invariants:**
  - Edge endpoints and view focus ids reference existing nodes.
  - Every label is bilingual.
- **Data owner / source of truth:** Owner. For FlyWorkFlow it derives from `flyworkflow.architecture.json` (Archify).

### Testimonial (new)
- **Description:** An authorized client quote.
- **Key attributes:**
  - `quote` (`{ en; es }`)
  - `authorName`
  - `authorRole` (`{ en; es }`)
  - `authorizedOn` (date)
  - Sensitivity: personal data published with consent.
- **Invariants:** Exists only with an authorization (BR-007).
- **Data owner / source of truth:** Client.

### Skill
- **Description:** A technology in the skills grid.
- **Key attributes:**
  - `id`
  - `label`
  - `iconPath`
  - `iconPathDark?`
- **Invariants:** Unique `id`.
- **Data owner / source of truth:** Owner (BR-006).

### ContactMessage (persisted)
- **Description:** A message from the contact form.
- **Key attributes:**
  - `id` (BigInt)
  - `name` (≤ 80)
  - `email` (≤ 120)
  - `message` (text)
  - `submittedAt`
  - `sourceIp?`, `userAgent?`: nullable columns that are never written; not stored by decision
    (OQ-005, DEBT-008).
  - Sensitivity: **confidential** (personal data).
- **Invariants:** BR-003.
- **Data owner / source of truth:** MySQL `contact_messages`.

> Note: `api/prisma/schema.prisma` also defines content models (Language, Project, Skill,
> Technology, SocialPlatform …). Only the persistence smoke test reads them; the site uses the
> static data. Recorded as debt DEBT-002 in the roadmap.

## Relationships
```mermaid
erDiagram
  PROJECT ||--o{ DEMO_CREDENTIAL : "offers"
  PROJECT ||--o| CASE_STUDY : "is told in"
  PROJECT ||--o| ARCHITECTURE_MAP : "is drawn in"
  PROJECT ||--o| TESTIMONIAL : "is endorsed by"
  ARCHITECTURE_MAP ||--|{ ARCHITECTURE_NODE : "has"
  ARCHITECTURE_MAP ||--o{ ARCHITECTURE_EDGE : "has"
  ARCHITECTURE_MAP ||--o{ ARCHITECTURE_VIEW : "has"
```

## Life cycles
```mermaid
stateDiagram-v2
  [*] --> Requested: owner sends questionnaire
  Requested --> Authorized: written consent [BR-007]
  Requested --> Declined: no consent
  Authorized --> Published: spec merged
  Published --> Withdrawn: author revokes [BR-007]
  Declined --> [*]
  Withdrawn --> [*]
```
*(Testimonial life cycle. The other entities are static content with no life cycle; N/A.)*

## Data classification
| Data | Class (public / internal / confidential / restricted) | Encryption at rest | Retention |
|---|---|---|---|
| Projects, case studies, maps, skills, CV links | Public | N/A | Versioned in git |
| Demo credentials (fictional accounts) | Public | N/A | Versioned in git |
| Testimonial (name + quote) | Public with consent | N/A | Until revoked |
| Contact messages | Confidential | Per MySQL host (to confirm) | 90 days, then automatic deletion (OQ-005 resolved 2026-11-29; NFR-014, applied in spec 009) |
| API secrets (SMTP, Turnstile, DB URL) | Restricted | Host env vars | N/A — never in repo |
