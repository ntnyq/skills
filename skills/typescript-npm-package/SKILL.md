---
name: typescript-npm-package
description: Create, modify, review, or prepare TypeScript npm packages in ntnyq's preferred style. Use for package scaffolding, exports, tsdown builds, declaration output, Vitest tests, package.json metadata, monorepos, or Chinese prompts such as "typescript npm 包开发", "TS 包", "npm package", or "库开发". Use release-engineering instead for live publishing, tags, releases, dist-tags, or promotion.
---

# TypeScript NPM Package

Use this skill for library/package work intended to be consumed by other projects. Optimize for a small public API, strict types, ESM-first packaging, and predictable release checks.

**Core constraint:** Treat the public entry points, declarations, metadata, and
packed artifact as the package contract; source files are implementation details.

## Scope

- Apply this skill to TypeScript package APIs, builds, declarations, metadata,
  tests, export maps, and package-oriented monorepos.
- Keep application feature work outside this skill. Use `release-engineering` for
  live publishing, tags, release creation, dist-tags, and promotion workflows.

## Workflow

- [ ] Inspect package and workspace metadata, TypeScript/build/test config,
      public entries, tests, and sibling packages.
- [ ] Define the consumer-facing runtime and type contract before changing the
      implementation or export map.
- [ ] Implement the smallest cohesive change while preserving the repository's
      module format, package manager, scripts, and naming style.
- [ ] Update tests, declarations, docs, metadata, and build entries that expose
      or verify the changed contract.
- [ ] Build and inspect the package, then run the delivery checks.

## Package Defaults

- Prefer pnpm, ESM, strict TypeScript, and `src/index.ts` as the main public entry when appropriate.
- Prefer `tsdown` for builds, with `clean: true`, declaration output, and explicit entries.
- Use the project's existing typecheck command. For new packages, choose the
  installed TypeScript compiler that supports the project's configuration.
- Prefer Vitest for unit tests and snapshots only when they improve the review surface.
- Prefer `oxlint`/`oxfmt` for small libraries when already present; use `@ntnyq/eslint-config` when the project uses ESLint.
- Use `files` and `exports` to describe the actual build output. Set
  `type: "module"` for ESM and `publishConfig.access` where the registry needs
  it. Set `sideEffects: false` only when every module can safely be omitted
  when its exports are unused. List side-effectful assets or entries explicitly
  if only some files require evaluation.
- For Node-targeted packages, align `engines.node` with the oldest supported
  runtime tested by the project and the Node APIs used by the shipped code.

## API Design

- Keep the public API narrow and explicit. Re-export only stable types and functions.
- Design types as part of the API, not an afterthought. Export option/result types that users need.
- Give each exported function or public method a multiline JSDoc `@example`.
  Check imports against the actual package entries and use `add-comments` for
  the rest of the comment conventions when available.
- Avoid runtime dependencies unless they materially reduce complexity or match the package's domain.
- Use peer dependencies for host frameworks such as Vue, Vite, Rollup, Webpack, or unplugin integrations when consumers must provide them.
- Keep implementation modules internal unless there is a clear consumer use case.

## Implementation Pattern

For a simple package, prefer:

```text
src/
  index.ts
tests/
  index.test.ts
package.json
tsconfig.json
tsdown.config.ts
vitest.config.ts
```

For multi-entry packages or plugins, mirror the export map with explicit source entries and tests for each public entry.

## Anti-Patterns

- Exporting internal modules because they are convenient to import in tests.
- Adding a runtime dependency without checking whether a peer, dev dependency,
  or small local implementation better matches the consumer contract.
- Publishing, tagging, or changing release channels as incidental package work.

## Delivery Check

Run the repository's release-check equivalent when possible:

- `pnpm format:check`
- `pnpm lint`
- `pnpm typecheck` or the repository's equivalent, run directly.
- `pnpm test`
- `pnpm build`
- When publishable files, metadata, or exports change, pack an actual archive
  with the repository's package manager. Inspect its contents and install it in
  a clean consumer to verify changed runtime entries and exported types.
