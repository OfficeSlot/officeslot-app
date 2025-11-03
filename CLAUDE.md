# Hello World

A single Next.js app (App Router, TypeScript, Tailwind, pnpm).

## Local dev

- Run `nvm use` before commands. The version is in `.nvmrc`.
- `pnpm dev` starts the dev server.
- `pnpm check` typechecks.
- `pnpm lint` runs ESLint.

## Coding rules

- Use static `import`. Do not use `require`, and do not use dynamic `import()` unless there is a strong reason.
- Add JSDoc only when the name does not already say what the function does.
- New UI must work in both light mode and dark mode.
- Export a React component's prop types from the top of the file that defines the component.
- Avoid `any`. Use `unknown` when a value is genuinely untyped.
- Do not add markdown docs unless asked.
- Indent with 3 spaces (`tabWidth` in `.prettierrc`).

## Comments

Prefer names and types over comments. A comment earns its place when it states a rule, workaround, or constraint the code itself does not show. Do not narrate the next line.

A new component file gets one file-top description of one or two lines. Do not add per-function JSDoc that restates the signature.

## Tests

Add a test when it would catch a regression that review, the type checker, and neighbouring tests would miss. Skip tests that only restate wiring or copy a label.

## Git

- Work on a branch off `main`: `feature/Backlog-123-short-name`, `fix/Backlog-456-short-name`, or `chore/short-name`.
- Commit message: `Backlog-123: imperative summary`. Leave out the key only for chores without a ticket.
- Merge to `main` with `--no-ff` through a pull request.
- Update `CHANGELOG.md` for each release and tag it `vX.Y`.
- Do not force-push, skip hooks, or amend a commit that has already been pushed.

## Agent context

This file is always on. Cursor and Claude Code both read it every session. Keep it short.

Add an area `CLAUDE.md` only when a folder has rules of its own. Pair it with a glob stub in `.cursor/rules/` that tells Cursor to read that file. Claude Code reads a nested `CLAUDE.md` on its own.

Put an on-demand workflow in `.claude/skills/<name>/SKILL.md`.

`AGENTS.md` is written and restored by Next.js on `next dev`. Leave that file to Next.js. Project rules belong here.
