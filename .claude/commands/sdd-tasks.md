---
description: SDD phase 5 — breaks an approved plan into atomic tasks
argument-hint: "<NNN>"
context: fork
agent: planner
background: false
---
<!-- Generated from .harness/commands/sdd-tasks.md by .harness/sync-claude-code.mjs. Do not edit. -->
Read AGENTS.md and MEMORY.md first: you do not see the conversation.

Spec: $ARGUMENTS

1. Read specs/NNN-*/plan.md.
2. Write specs/NNN-*/tasks.md (template D.21): atomic, ordered tasks; each with AC, files, a
   concrete verification command and dependencies; mark [P] only if no files are shared.
   "Library absent" greps match the import (`from "motion`), not the bare word (testing-conventions
   rule 10).
   - Each `Verify` must pass with its own exact wording. When a task fixes both exact text and a
     limit (length, count), compute it while writing (`awk '{ print length }'`, `wc`). No two
     checks may contradict each other (spec 002 T-21: exact row text vs ≤ 100 chars).
   - Every measurement in a task is deterministic (fresh browser context, fixed viewport, fixed
     scroll path and waits) or is recorded as a range over ≥ 3 runs. Counts affected by
     replaying animations (`once: false`) state the scroll path (spec 003, DEBT-010: 54 vs 18).
   - A thin-headroom baseline (< 5 %, flagged in the plan) gets a task that re-measures it after
     the change; a layout task at 360 px checks it with a wide fallback font (spec 004, DEBT-033).
   - Browser evidence for an AC that names the built site runs on
     `npm run build --prefix frontend && npm run preview --prefix frontend`, never
     `npm run dev`. The dev server is only for probes labelled "exploratory".
   - Dry-run every `Verify` once on the current tree: a command that must fail before the task
     fails for the intended reason, and a "no match" grep is checked against a planted positive.
     Record "Verify dry-run: done" in `tasks.md` (spec 005, C-05).
   - A task's Files list every file it writes, logs included (spec 005, C-09: T-02 and
     `debt-034.md`).
   - A task whose evidence needs CI after a push point is split into the work task and a
     lettered evidence task (e.g. T-16 and T-16b), one commit each (spec 005, C-08).
   - An M task's Evidence lists every property its AC names (status code, title, canonical, …),
     and its Verify checks each one; the coordinator asks the owner for each (spec 006, V-01).
3. Every AC is covered by at least one task with a test.
4. Close by requesting 🚦 G-Plan through the coordinator.
