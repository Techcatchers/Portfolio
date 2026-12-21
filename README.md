# Rishabh Agrawal: portfolio

[![CI](https://github.com/Techcatchers/techcatchers.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/Techcatchers/techcatchers.github.io/actions/workflows/ci.yml)

Senior Backend & Applied AI Engineer. This repository is my portfolio site, and also an example of how I build software: content as validated data, a static Next.js export, and a quality gate that every change passes, whether I wrote it or an AI agent did.

**Live:** https://techcatchers.github.io/

## The quality gate

| Check            | Tool                                                                        | Runs                     |
| ---------------- | --------------------------------------------------------------------------- | ------------------------ |
| Lint             | ESLint 9: Next.js Core Web Vitals, type-aware TypeScript rules, strict a11y | pre-commit, CI           |
| Types            | TypeScript 6, `strict` and `noUncheckedIndexedAccess`                       | pre-commit, CI           |
| Format           | Prettier, with Tailwind class sorting                                       | pre-commit, CI           |
| Spelling         | CSpell on code, content and docs                                            | pre-push, CI             |
| Unit tests       | Vitest and Testing Library, coverage at least 90% lines, 85% branches       | pre-commit (related), CI |
| Content          | Zod schemas, plus editorial rules written as tests                          | pre-commit, CI           |
| HTML             | html-validate: the HTML standard, accessibility and document rules          | CI                       |
| Browser and a11y | Playwright on desktop and a Pixel 7, axe-core for WCAG 2.2 AA               | CI                       |
| Lighthouse       | 100 in every category, mobile and desktop, every page                       | CI                       |
| Commit messages  | Conventional Commits via commitlint                                         | commit-msg               |
| Launch           | No `[PLACEHOLDER]` links left in content                                    | deploy                   |

## Working with AI

I build this with Claude Code as a pair programmer. I set the direction, make the calls and review every change; the agent drafts code, tests and docs. [`CLAUDE.md`](CLAUDE.md) is the brief it works from: the commands, how the code is organised, and the rules. The rules that matter most, like keeping client names off the site, are tests, so neither of us can break them by accident. Hooks and CI hold both of us to the same gate.

## Run it

Requires Node 26 LTS (`nvm use`).

```bash
npm install
npm run dev          # http://localhost:3000/
npm run verify       # lint, types, format, spelling, unit tests, content
npm run verify:full  # plus the static build, browser tests and Lighthouse
```

## Edit the content

All copy and links live in [`content/`](content). Each file is checked against a schema in [`src/content/schema.ts`](src/content/schema.ts) when the site builds, and by the pre-commit hook. A link that doesn't exist yet is written as a placeholder such as `[ARXIV_URL]`. It renders as plain text, never as a dead link, and the deploy stays blocked until it is filled. [`LAUNCH-CHECKLIST.md`](LAUNCH-CHECKLIST.md) lists them all.
