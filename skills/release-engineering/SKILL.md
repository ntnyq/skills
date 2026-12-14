---
name: release-engineering
description: Review release readiness or manage npm and multi-platform releases, registry verification, provenance, prereleases and promotion. Use for 发布前审查, npm 发布, tags and dist-tags. Exclude ordinary CI changes, library development, dependency upgrades and application deployment.
---

# Release Engineering

Build release workflows that verify the exact consumer artifact before any
irreversible publication step.

**Core constraint:** Never publish packages, create or move tags, create a
release, or promote a channel without explicit authorization for the exact
version, registry, channel, and repository.

## Scope

- Apply this skill to package and artifact readiness, publication, prereleases,
  stable promotion, and post-publish verification.
- Keep ordinary CI maintenance and application deployment outside this skill
  unless they are part of the requested package release path.
- Use the relevant package-development skill for source, API, and build design;
  this skill owns the release gates and external mutations.

## Workflow

Choose the mode before running any project command. Inspect manifests,
workspace config, branch, tags, CI and release documentation. Trace commands
invoked by lifecycle hooks, including nested tasks, for uploads, pushes,
tagging or other side effects. With [npm 11 lifecycle scripts](https://docs.npmjs.com/cli/v11/using-npm/scripts/)
(checked 2026-12-13), even `npm pack --dry-run --offline` can run `prepack`,
`prepare` and `postpack`. A `prepack` that calls an upload task must be
identified before any trial.

1. **Review only.** Leave files and external state unchanged. Use static
   evidence or requested read-only registry queries. Skip install, build,
   packing and project scripts. Report location, trigger, evidence, impact,
   proposed fix, verification method and unverified gates. Stop here.
2. **Dry run.** Use a disposable copy without publishing credentials or
   external writes. Run only inspected, safe tasks. Where supported,
   `--ignore-scripts` can help inspect the file list. Record any skipped
   generation or tests and the resulting gaps. Never promote a partial build.
3. **Execution.** Record the exact repository, registry, version, tag, channel
   and artifacts. Apply the relevant gates, including isolated consumer tests.
   Match each mutation to existing authorization. Obtain missing or changed
   authorization before acting. Execute once and verify the resulting state.
   For tag-only checks and promotion, inspect the existing release without
   rebuilding it.

## Readiness Gates

- Keep package versions, workspace manifests, release tags, changelogs, and
  release channels consistent.
- Run the repository's release-check equivalent before generating release notes
  or publishing.
- Inspect the packed file list and verify that every public export resolves from
  the artifact rather than from the source tree.
- Publish the verified archive when the release tool accepts prebuilt artifacts.
  When CI builds the archive, run the artifact checks on the CI output before
  uploading it to the registry.
- Test required peer dependencies, optional dependencies, CLIs, native bindings,
  WASM files, and sidecar packages according to the package contract.
- Pin third-party GitHub Actions to full commit SHAs with readable version
  comments and keep job permissions minimal. Check [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
  requirements for the installed CLI, CI provider, runner and package
  (checked 2026-12-13). OIDC authenticates the workflow. Separately verify
  any provenance attestation against the archive digest, repository, commit
  and workflow. Check provider and repository/package visibility support.
  Record unavailable evidence and block promotion if required proof is missing.
- For every archive record name, version, source commit, target platform,
  filename, SHA-512 and consumer checks. Compute SRI as `sha512-` plus the
  Base64 digest of the exact archive bytes. Revalidate after any rebuild.

## Registry And Promotion Checks

- After publishing and before promotion, compare each npm archive's recorded
  SRI with the exact version's `dist.integrity` on the intended registry.
  Check other platform assets against their recorded digests. Stop on a
  mismatch and investigate the source and build before any further mutation.
- Check that the dist-tag points to the expected version on the intended
  registry. Install that exact version from the same registry in a clean
  temporary project and exercise representative public imports and commands.
- Retry only errors known to come from registry eventual consistency. Bound the
  attempts and delay; do not retry authentication, version-conflict, manifest,
  integrity, or functional-test failures.
- Move a dist-tag only to an exact, already published version whose artifacts
  and commit match the approved candidate. For example, a tag move preserves
  the version `1.2.0-rc.1`. Releasing `1.2.0` requires a separately built,
  verified, and authorized publication.
- Keep machine-readable readiness evidence when promotion depends on multiple
  platforms, compatibility reports, or issue-severity gates.

## Failure Handling

- Pause further external mutations after an unexplained failure. Check the
  registry and repository state before retrying an operation with an ambiguous
  result. Resume only through a verified recovery path within the authorized
  target.
- Report which external mutations succeeded, which target failed, and the safest
  recovery options.
- Verify that the authorization covers each recovery mutation, including deleting
  releases, moving tags, deprecating versions, changing dist-tags, or publishing
  a replacement version.

## Anti-Patterns

- Treating a successful source build as proof that the packed package works.
- Publishing before release checks, artifact inspection, or consumer smoke tests.
- Using floating action tags, broad workflow permissions, or unbounded retries.
- Hiding a partially completed release behind a generic failure message.

## Delivery Check

- Confirm the reported version, tag, dist-tag, registry, commit, and artifact set.
- Record the readiness commands and consumer smoke tests that passed.
- Verify the published metadata and provenance, or clearly describe the partial
  external state and the next authorized recovery step.
