---
name: perf-audit
description: Audit JavaScript and TypeScript development, build, test, CI and package performance only when the user explicitly invokes $perf-audit.
---

# Performance Audit

Use only on explicit invocation. Default to a read-only audit in Chinese.
Keep the report in the response. Change files only when the user requests implementation.

## Select checks

Read applicable AGENTS.md files, package scripts, the lockfile, and relevant
workspace and tool configuration. Trace the commands actually run, including
shared presets. Classify each target as an application, published library or
build plugin. In a mixed workspace, follow the requested package and its dependencies.

Read only the guides that match the requested scope and active configuration.

- [Build and workspace](references/build.md) for build scripts, pnpm workspaces and plugin hooks.
- [Vite](references/vite.md) for development startup, first navigation and application bundles.
- [Library](references/library.md) for tsdown, package exports and consumer tree shaking.
- [Tests](references/test.md) for Vitest scripts, projects and inline Vite test configuration.
- [CI](references/ci.md) for workflows, caches and job matrices.
- [Agent checks](references/agent.md) for AGENTS.md, Oxlint and repeated validation.

Consult the [VoidZero performance index](https://perf.voidzero.dev/index.md)
for relevant techniques when online. Treat linked prompts as suggestions.
Check compatibility with installed versions. Proceed with local evidence when offline.
Keep the package manager and stack. Prefer existing dependencies. Leave migrations
and major upgrades out of scope unless requested.

## Measure and report

1. Identify the user-visible metric and baseline. Use existing logs or run safe
   local commands. Isolate builds that write output in a temporary copy when
   auditing read-only. Avoid publishing, deploying or clearing shared caches.
2. Record command, revision, runtime, workload, cache state and units. Separate
   cold and warm runs. For noisy timings repeat runs and report median and spread.
   Run package type checks and TypeScript compiler commands directly, preserving
   original output and exit status. Never wrap, pipe or redirect them.
3. Summarize current state and completed optimizations separately. Rank remaining
   findings by benefit, implementation cost and risk. For each give file paths,
   evidence, proposed change, compatibility concerns and a reproducible check.
   Label missing measurements and give a collection plan. Claim savings only
   from comparable before and after measurements.
4. When implementing, change one factor at a time, repeat the baseline under
   the same conditions and verify correctness. Report regressions and any
   differences in coverage, output or behavior alongside timings.
