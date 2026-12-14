---
name: bump-deps
description: Plan or apply dependency upgrades in JavaScript and TypeScript projects, including pnpm workspaces, major version migrations, and peer dependency conflicts. Use for requests such as "升级所有依赖，包括 pnpm", "升级依赖但保留 TypeScript 版本", "检查依赖更新", or "处理升级后的兼容问题". Exclude release version bumps for the project's own packages.
---

# Bump Deps

## Scope

- For an assessment or upgrade plan, inspect versions and upstream changes
  without editing files or running an install. Report the affected declaration,
  triggering version constraint, evidence, impact, remedy and verification
  method. For an upgrade, carry the change through migration and verification.
- For "all dependencies", inventory direct runtime, development, and optional
  dependencies at the root and in every workspace package. Respect narrower
  package filters, version limits, exclusions, and lockfile-only requests.
- Include the project's package manager when requested or required by the
  repository's update policy. Follow local `bump-pnpm` or `bump-oxfmt`
  instructions when available and applicable. Keep global tools unchanged.

## Choose versions

1. Identify the package manager and version from project metadata, lockfiles,
   and CI. Record each target's declared range and resolved version before
   editing. Check existing changes to manifests, configuration, and lockfiles.
2. Trace each declaration to its source. In pnpm workspaces, inspect
   `pnpm-workspace.yaml`, default and named catalogs, `overrides`, patches,
   and all consumers of a shared entry. Check the root separately when using
   workspace filters. Use `pnpm why <package>` to trace transitive dependencies.
3. Check the configured registry for published versions, dist-tags, engines,
   and peer requirements. Prefer the newest stable release allowed by the
   request and repository policy. Keep prereleases on their intended channel
   unless the user requests a transition. Respect release-age and trust rules.
4. For major upgrades and other breaking changes, read official release notes
   and migration guides across the skipped versions. Match changed APIs,
   defaults, config keys, types, and runtime requirements to actual project
   usage. Choose compatible versions of hosts, plugins, and adapters together.
5. If the latest release conflicts with a fixed constraint, identify the
   conflicting requirements. For a general upgrade, use the highest compatible
   release and report the gap. For an explicit target, report the blocker and
   continue independent upgrades without silently substituting another version.

## Apply the upgrade

- Update versions where they are defined. Preserve the project's pinning
  style, dependency sections, aliases, and `workspace:`, `catalog:`, `link:`,
  and `file:` references. If a shared catalog change would upgrade excluded
  packages, isolate the change using the project's existing conventions or
  report the conflict.
- Treat `peerDependencies` as supported consumer versions. Keep compatible
  ranges when upgrading the development copy of a host. Verify additional
  versions before widening support and preserve previously supported versions
  unless dropping them is in scope.
- For pnpm upgrades, align `packageManager`, CI setup, and version-specific
  settings. Check the actual pnpm version before regenerating the lockfile.
- Distinguish the Node.js version needed to build from the runtime supported
  by the shipped code. Check `engines`, version files, and the CI matrix.
  When assessing new Node.js support, check the official release schedule
  and test candidate versions alongside the supported minimum.
- Migrate affected source, configuration, and tests in related groups. Recheck
  overrides and patches against the new dependency tree. Resolve conflicts at
  the relevant dependency or parent package. Avoid blanket overrides, forced
  installs, disabled peer checks, and type suppressions.
- Use the project's package manager to update the existing lockfile. Review
  the diff for unrelated resolutions, lockfile format changes, and excluded
  versions. When TypeScript is excluded, preserve both its declaration and
  the compiler version resolved for each affected package.

## Verification and report

- Verify a frozen install, such as `pnpm install --frozen-lockfile`, and
  investigate new peer, engine, or install-script warnings. Recheck outdated
  packages against the original scope to catch missed upgrades.
- Run the repository's applicable format check, lint, typecheck, tests, and
  build. Run type-check scripts and TypeScript compiler commands directly,
  preserving their output and exit status. Exercise changed behavior and
  affected workspace consumers. Fix regressions and rerun failed checks.
- Report old and new versions, compatibility changes, held or blocked packages
  with reasons, and checks passed, failed, or skipped. Distinguish verified
  Node.js versions from CI matrix entries awaiting a run.
- When asked about upstream features, link the relevant release notes, identify
  where each feature fits in the project, and separate optional adoption from
  required migrations.
