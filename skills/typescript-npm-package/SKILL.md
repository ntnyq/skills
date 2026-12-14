---
name: typescript-npm-package
description: Create, maintain or review TypeScript libraries for other projects to consume. Use for public APIs, package entries, exports, builds, declarations and packed consumer tests. Exclude app-only changes to Vitest or package.json and tasks limited to publishing or checking registry tags.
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

For review only, leave files unchanged. Report each finding with its location,
trigger, evidence, impact, proposed fix and verification method. For requested
changes, apply the relevant steps below and verify the result.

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
- Give each function or method reachable from a public package entry a multiline JSDoc `@example`.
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

Before running build, pack, install or release-check scripts, trace lifecycle
hooks and nested commands for external effects. Even a pack dry run can run
uploads. Isolate safe tasks and report gaps if a required hook must be skipped.
For implementation tasks, use applicable local checks.

- `pnpm format:check`
- `pnpm lint`
- `pnpm typecheck` or the repository's equivalent, run directly.
- `pnpm test`
- `pnpm build`

When publishable files, metadata or exports change, pack an actual archive
and inspect its manifest and files. Install it outside the workspace without
source aliases. Keep the filename, package, version, platform, commit, SHA-512
SRI and results for release verification. Leave publishing to an explicit task.

- List the root and every public subpath, including concrete matches for
  wildcard exports. For each supported condition record the runtime target,
  declaration file and result. Test `import` and `require` only as promised,
  including the oldest supported Node version. Keep ESM-only packages ESM-only.
- Exercise representative values and type-check imports in each supported
  [TypeScript resolution mode](https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html)
  (checked 2026-12-13), such as NodeNext and bundler. Check type-only entries
  with type imports. Report untested combinations explicitly.
- Use existing API snapshots or declaration reports per entry. Review removed
  exports and changed signatures against the previous version before updating
  snapshots. When no tool exists, compare emitted declarations directly.
