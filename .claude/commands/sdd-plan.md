---
description: SDD phase 4 — writes the technical plan for an approved spec
argument-hint: "<NNN>"
context: fork
agent: planner
background: false
---
<!-- Generated from .harness/commands/sdd-plan.md by .harness/sync-claude-code.mjs. Do not edit. -->
Read AGENTS.md and MEMORY.md first: you do not see the conversation.

Spec: $ARGUMENTS

1. Precondition: spec.md status is Approved (Definition of Ready, GENESIS §C.5). Otherwise stop.
2. Read the spec, docs/architecture/overview.md, docs/adr/ and the code the feature touches.
3. Write specs/NNN-*/plan.md (template D.20): approach and discarded alternatives, exact file
   paths, contracts, UI components, AC → test mapping, dependencies (Art. 10, versions checked
   with `npm view`), risks, affected ADRs. New architecture decision → propose an ADR (/adr).
   Mutation spot-checks name their revert method: the inverse edit, or `git checkout -- <file>`
   only on a file that was clean before (`testing-conventions` rule 11), never a bare checkout.
4. Baselines before G-Plan: measure today's value of every number the spec judges (LCP / CLS,
   bundle size, layout boxes such as the fold) with the method its AC names, and record it in
   the plan. If a baseline already fails its threshold, raise an OQ to the human before G-Plan
   (spec 002: the LCP baseline failed NFR-001 and was found only at T-01).
   - A baseline that meets its budget with < 5 % headroom (spec 004: LCP 2488 / 2500 ms) is
     flagged as a risk at G-Plan with a debt id.
   - List which brand fonts are actually loaded, and check layout at 360 px with a wide
     fallback font (spec 004: DejaVu Sans on Linux CI, DEBT-033).
   - For every M AC and production check, name the target URL and confirm an agent can reach it
     (spec 004: the Vercel preview is behind Vercel Authentication → verify in production after
     merge). Decide the alternative at G-Plan.
   - If Linux CI is needed before validation, name the draft-PR point (task and push point) for
     Hernán to approve at G-Plan: CI runs only on PRs and `main` (spec 005, DEBT-034). Adding
     `workflow_dispatch` to `ci.yml` is an alternative for a later chore.
   - Grep the existing tests for rules that scan every dictionary leaf or every data record
     (e.g. `dictionaries.test.ts` AC-003-03 "Full Stack", `headCopy.test.ts` lengths) and check
     the new copy against each one before G-Plan (spec 006: T-06 blocked on AC-003-03 vs D-1).
5. Do not write code. Recommend /sdd-tasks NNN.
