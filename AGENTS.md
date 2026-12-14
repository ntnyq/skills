# Repository Guidelines

## Project Structure & Module Organization

This repository is a pnpm-managed collection of agent skills. Each skill lives in
`skills/<skill-name>/` and uses a required `SKILL.md` as the main instruction
file. Agent-specific adapters belong under `skills/<skill-name>/agents/`; for
example, `skills/vue-app/agents/openai.yaml`. Root files such as
`package.json`, `.oxfmtrc.jsonc`, and `pnpm-workspace.yaml` define shared
tooling and formatting. Keep task-specific references in the owning skill's
`references/` directory and link them from the instructions.

## Build, Test, and Development Commands

Install dependencies with `pnpm install`. The `prepare` script installs Husky
hooks. Use `pnpm lint` for Oxlint on scripts, `pnpm format:check` to verify
formatting and `pnpm format` to apply oxfmt. Use `pnpm check:skills` for skill
metadata, local links, README entries and evaluation coverage. Run `pnpm test`
for the validator tests. Review Markdown and YAML directly.

## Coding Style & Naming Conventions

Use 2-space indentation, LF line endings, UTF-8 text, and final newlines as
defined in `.editorconfig`. Skill directory names should be kebab-case, such as
`typescript-style` or `project-structure`. Keep skill instructions direct,
actionable, and scoped to the skill. For JavaScript, TypeScript, JSON-like
config, Markdown and YAML, rely on oxfmt. Use Oxlint for executable scripts.

## Testing Guidelines

Run all four CI checks before opening a pull request. Keep each skill's
README entry, directory, frontmatter name and Codex prompt in sync. Include
positive and near-miss cases in `evals/cases.json`. For description, workflow
or high-risk example changes, compare both revisions in fresh temporary
projects with the same model, tools and fixtures. Give the model only the
prompt. Record loaded skill paths, task outcomes and unintended changes
separately. Repeat divergent cases. Keep release simulations offline.
Describe manual verification for executable examples in the PR.

## Commit & Pull Request Guidelines

Recent history uses Conventional Commit-style prefixes, including `feat:`,
`docs:`, and `chore:`. Keep commit subjects short and imperative, for example
`docs: add vue testing skill notes`. Pull requests should describe the changed
skills, explain why the update is useful, list validation commands run, and link
related issues when available. Include screenshots only for documentation or
rendering changes where visual output matters.

## Agent-Specific Instructions

Run package type checks and TypeScript compiler commands directly, preserving
output and exit status.
