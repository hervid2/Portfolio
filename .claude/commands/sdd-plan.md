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
5. Do not write code. Recommend /sdd-tasks NNN.
