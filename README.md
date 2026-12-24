# ntnyq's skills

A curated collection of [Agent Skills](https://agentskills.io/home) reflecting [ntnyq](https://github.com/ntnyq)'s preferences.

## Installation

Install individual skills in the current project, or select the entire collection.

```bash
pnpx skills add ntnyq/skills --skill vue-app --skill vue-sfc-style
pnpx skills add ntnyq/skills --skill='*'
```

Use `-g` to install globally.

```bash
pnpx skills add ntnyq/skills --skill='*' -g
```

### Migrating UnoCSS

This repository's `unocss` is now `unocss-style` so it can coexist with
[`antfu/skills`](https://github.com/antfu/skills). Install in the original
scope, then check the list and the path loaded by `$unocss-style`.

```bash
pnpx skills add ntnyq/skills --skill unocss-style
pnpx skills list
```

For global installs add `-g` to both commands. Update saved prompts and
references to the personal conventions. Remove a stale `unocss` only after
verifying its source is this repository. Keep the upstream skill intact.

Learn more about the CLI usage at [skills](https://github.com/vercel-labs/skills).

## Skills

- [`add-comments`](./skills/add-comments/SKILL.md) - Add multiline JSDoc, npm API examples, and dotenv comments.
- [`bump-deps`](./skills/bump-deps/SKILL.md) - Upgrade JavaScript and TypeScript dependencies and resolve compatibility issues.
- [`data-testid`](./skills/data-testid/SKILL.md) - Design stable frontend test selector contracts.
- [`element-plus`](./skills/element-plus/SKILL.md) - Apply ntnyq Element Plus component conventions.
- [`naming-style`](./skills/naming-style/SKILL.md) - Apply ntnyq naming conventions for variables, constants, and types.
- [`perf-audit`](./skills/perf-audit/SKILL.md) - Audit frontend tooling and package performance in Chinese. Explicit invocation only with `$perf-audit`.
- [`project-structure`](./skills/project-structure/SKILL.md) - Organize projects and modules with ntnyq defaults.
- [`release-engineering`](./skills/release-engineering/SKILL.md) - Prepare and verify package and artifact releases.
- [`theme-color`](./skills/theme-color/SKILL.md) - Preserve semantic frontend colors across themes.
- [`typescript-npm-package`](./skills/typescript-npm-package/SKILL.md) - Create and maintain TypeScript npm packages with ntnyq defaults.
- [`typescript-style`](./skills/typescript-style/SKILL.md) - Apply ntnyq TypeScript coding standards.
- [`unocss-style`](./skills/unocss-style/SKILL.md) - Configure and write UnoCSS in ntnyq's preferred style.
- [`vue-app`](./skills/vue-app/SKILL.md) - Build Vue/Nuxt/Vite applications in ntnyq's preferred style.
- [`vue-sfc-style`](./skills/vue-sfc-style/SKILL.md) - Apply ntnyq Vue single-file component standards.

## Validation

Run `pnpm check:skills` for metadata, links, the index and regression case
coverage. Run `pnpm test` for the validator tests, `pnpm lint` for scripts
and `pnpm format:check` for formatting. See [regression cases](./evals/cases.json)
for paired prompts and expected outcomes. Test behavior in isolated projects
using repository copies when changing discovery or workflows.

## License

[MIT](./LICENSE.md) License © 2026-PRESENT [ntnyq](https://github.com/ntnyq)
