---
description: SDD phase 7 — validates a feature branch with a given focus
argument-hint: "<NNN> <compliance|e2e|quality-security>"
context: fork
agent: reviewer
background: false
---
<!-- Generated from .harness/commands/sdd-validate.md by .harness/sync-claude-code.mjs. Do not edit. -->
Read AGENTS.md and MEMORY.md first: you do not see the conversation.

Spec and focus: $ARGUMENTS   (focus: compliance | e2e | quality-security)

1. Read spec.md, plan.md, tasks.md and the diff `git diff main...HEAD`.
2. Run the validation for the focus (see .harness/agents/reviewer.md). Execute; attach evidence.
   Write `<scratchpad>/validation-<focus>.md` from the first step and append after every run, so
   an interruption loses at most one step. e2e: the suite must also pass on Linux (CI `e2e` job
   on the pushed branch, `gh pr checks --watch`, or a Linux container) before a consolidated
   APPROVED; Windows-only local e2e is not enough (spec 004).
   Locate code by symbol or `grep -n` pattern; re-check any line number a brief cites with
   `grep -n` on the HEAD under review (spec 005, QS-04).
3. Write your section with findings classified BLOCKER | MAJOR | MINOR | SUGGESTION and the
   Definition of Done checklist. When focuses run in parallel, each writes only
   `<scratchpad>/validation-<focus>.md`; the coordinator consolidates them once into
   specs/NNN-*/validation.md (template D.22): one findings table per focus and one consolidated
   AC → evidence table. A single focus may write its section to validation.md directly.
   Parallel order: e2e owns the single build / preview; quality-security mutations start after
   e2e releases it; compliance runs anytime. Reviewers run read-only in the main checkout with
   normalized absolute paths (worktree isolation is not reliable), one writer at a time.
   No full test suite, build or e2e run while another agent measures (timings, Lighthouse,
   timeouts); a measurement states the machine was otherwise idle, or is a range over ≥ 3 runs.
4. Verdict APPROVED only with no blocker or major findings. Never modify code.
