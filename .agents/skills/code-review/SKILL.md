---
name: code-review
description: Review code changes in this project (all uncommitted work by default, or a path, branch or commit) for bugs, security problems and broken project rules, then always run the linters before reporting. Use for /code-review, "review code", "check my changes" or "รีวิวโค้ด".
user-invocable: true
---

# code-review: review, then lint, then report

A review reads and reports. Don't edit files unless the user asks for fixes.

**Every review ends with the linters (step 3), with no exceptions:** also when nothing changed, when only docs were reviewed, or when there are no findings. A report without lint results is unfinished.

## 1. Decide what to review

- **No argument:** all uncommitted work. Use `git status --short` and `git diff HEAD`, **plus untracked files** (`git ls-files --others --exclude-standard`): `git diff` alone doesn't show them.
- **A path:** those files. **A branch or commit:** `git diff <ref>...HEAD`.

Say which of these you reviewed. If it is large, say what you read closely and what you skipped.

## 2. Review

Read each changed file and the code that calls it. Look for, in this order:

1. **Bugs:** wrong results, crashes, unhandled input, races, broken states after navigation (`cacheComponents` keeps left pages mounted).
2. **Security:** input limits, who may write, sessions and cookies, secrets. `docs/SECURITY.md` lists what is already known.
3. **Project rules** (`AGENTS.md`): Next.js 16 APIs checked against `node_modules/next/dist/docs/`; a DDL change bumps `SCHEMA_VERSION` and regenerates `DATABASE.md`; an API change updates `openapi.ts` and `swagger.json`; a UI change updates `DESIGN.md`, `/design` and a story; a new route or cross-page link updates `app/overview/flow.ts`; backend changes have tests.

For each finding, try to disprove it first: follow the code path, or reproduce it with a test or a script against a throwaway database (never `data/farmart.db`). Label it **confirmed** (you reproduced it) or **read from code**. Drop what you can't support, and leave out style preferences the linter doesn't enforce.

## 3. Run the linters (required)

After the review and before writing the report, run both:

```bash
npm run lint                             # must exit 0, no errors and no warnings
npx @google/design.md lint DESIGN.md     # 0 errors, 0 warnings
```

- Report what they print. A failure is part of the review result, but don't fix it unless asked.
- If one can't run, say so and why. Never write "lint passed" without having run it in this review.
- The Stop hook (`scripts/lint-on-stop.mjs`) does not replace this step: it only runs when files changed, and a review usually changes none.

## 4. Report

In the user's language:

1. **Findings**, most severe first: `file:line`, the problem, how it happens, a suggested fix, and confirmed / read from code. If there are none, say so and name what you checked.
2. **Lint:** the result of each of the two commands, with the output if it failed.

If the user then asks for fixes, run both linters again after the last edit (plus `npx tsc --noEmit` and `npm test`).
