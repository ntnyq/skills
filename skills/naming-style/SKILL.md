---
name: naming-style
description: Apply ntnyq's naming conventions when choosing identifiers, reviewing names across a codebase, or implementing and verifying renames. Covers functions, Vue composables, variables, constants, TypeScript types, files, and public APIs.
---

# Naming Style

Choose the shortest name that lets a caller predict the value, operation, or
side effect. Use the implementation and its consumers to establish meaning.
Follow local conventions when several names express that meaning equally well.

## Workflow

1. **Identify the task.** For a new name, recommend one spelling and show it in
   use. For a review, give recommendations without editing. For an implementation,
   apply only the requested changes and preserve any names marked for retention.
2. **Trace the symbol.** Read the current domain's glossary and schemas first.
   Preserve intentional distinctions between domains. For a repository review,
   inventory declarations by package and symbol kind. Inspect definitions, callers, tests,
   and peers. Check inputs, results, side effects, and failure cases. For a
   type, inspect who constructs it and which members consumers use.
3. **Check exposure.** Trace imports through package entries, subpaths, and
   re-exports. Distinguish local bindings, shared internals, public names, and
   externally defined keys. An export from a source file may be internal.
   Leave generated and third-party declarations under their owners' control.
4. **Compare candidates in context.** Read a call, condition, import, or type
   signature with the proposed name. Use one term for the same concept within
   its domain. Qualify different roles that currently share a name. Keep the
   existing spelling when the alternative adds no useful distinction.

For close calls, compare the [worked examples](references/examples.md) for the
relevant symbol kind. Check whether the same reason applies at this call site.

## Functions and predicates

Use `camelCase` and a verb that describes the operation from the caller's
perspective. Include the object or result when the receiver leaves it unclear.

| Intent         | Naming rule                                                                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Retrieval      | Use `get` for an accessor, `read` for reading a source or live state, and `find` for a search that can miss.                                                              |
| Construction   | Use `create` for a new value or definition. Reserve `register`, `bind`, and `mount` for the corresponding side effects.                                                   |
| Mutation       | Use `set` when the caller supplies a target state and `toggle` when each call inverts it. Name what changes, such as the selection or its contents.                       |
| Interpretation | Use `parse` for syntax, `decode` for an encoding, `normalize` for a canonical shape, and `resolve` for applying defaults, rules, or context.                              |
| Transformation | Use `compute` for a derived result, `map` for a correspondence, `to` plus the destination for conversion, and `format` for presentation.                                  |
| Conditions     | Use `is` or `are` for state, `has` for presence, `can` for ability, `should` for a decision, and `supports` for a feature. Name the condition that makes the result true. |

Name event handlers after the events they receive, such as `onCopyOrCut`.
Name the operations they invoke after their effects, such as
`deleteSelectedCellContents`. Keep established families such as `usePreferences`
for Vue composables, `defineCommand` for declarations, and `gfmPlugin` for plugin
factories. Keep local `open` and `close` when the owner is obvious.

## Variables and parameters

- Use `camelCase` noun phrases for values, refs, and computed values. Distinguish
  one item, a collection, an identifier, and a count. Use `valueByKey` for a
  lookup when direction matters. Apply predicate names to booleans, allowing
  clear contextual flags such as `options.enabled`.
- Include the relevant unit, coordinate space, or mathematical property when
  confusion would change the calculation. Check the formula and the comparison
  at the point of use. Keep conventional `x`, `y`, and `t` in short formulas.
- Replace placeholders such as `data`, `item`, and `next` when several values
  compete for that description. Distinguish nested callback parameters by role.

## Constants

- Use `SCREAMING_SNAKE_CASE` for fixed limits, protocol literals, stable keys,
  defaults, patterns, and static lookup tables. A fixed object or a value derived
  from other constants can qualify. Use `camelCase` for per-call results, refs,
  and mutable caches even when declared with `const`.
- Name the quantity and unit. Distinguish `DEFAULT_*` from `MIN_*` and `MAX_*`.
  Prefer `RE_*` for regular expressions unless the project consistently uses
  another convention such as `rPattern`.
- Give related constants a shared stem. Look for an existing constant that
  governs the same rule. Equal numeric values alone can be coincidental.
  Separate extraction and deduplication proposals from simple renames.

## Types

Use `PascalCase` for interfaces, type aliases, classes, and enums. Name the
domain concept first. Add a suffix when it distinguishes how the type is used.

| Role                | Naming rule                                                                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Identity and lookup | Use `Id` for an identifier, `Key` for a lookup token, and `EventMap` for event names mapped to payload types.                                                                                    |
| Configuration       | Use `Options` for caller input, `ResolvedOptions` after defaults, and `Config` for setup. Align `UsePreferencesOptions` with `usePreferences`. Qualify plugin-only options with `PluginOptions`. |
| Lifetime            | Use `Context` for capabilities passed into an operation, `State` for evolving state, and `Snapshot` for a point-in-time view.                                                                    |
| Behavior            | Use `Handler` for callbacks, `Provider` for an implementation supplying a capability, and `Controls` for a group of operations. Prefer role nouns such as `NodeRenderer` for callable types.     |
| Data                | Use `Payload` for data sent with an event or request and `Result` for an operation's output. Name a stored subset precisely.                                                                     |

Use generic parameters such as `Plugin`, `Args`, or `Left` and `Right` when their
roles matter to callers. Keep `T` for an obvious local transform. Avoid prefixes
that merely repeat the declaration kind.

## Files and exports

Follow sibling casing and framework discovery rules. Match the main export when
useful. Prefer one or two words when the directory supplies the domain, as in
`document/parse.ts` or `composables/preferences.ts`. Keep `types.ts` for grouped
types and `index.ts` for intentional aggregation. Prefer named exports unless
the framework or repository expects a default.

## Review checks

- [ ] Verify each finding against a use site or test. Explain what a reader
      could infer incorrectly and how the proposal fixes it.
- [ ] For a broad review, group related changes by symbol kind and separate
      public API changes. Rank misleading names ahead of consistency edits.
      Give each proposal a stable number, package, file and location, original
      symbol, role, proposed name, triggering use, impact and verification step.
      List names worth keeping with their rationale.
- [ ] State the scope reviewed and any gaps. For a review-only request, stop
      here. For a follow-up, match selected numbers to the original proposals.

## Rename and verification

- [ ] Before applying numbered suggestions, resolve each original symbol again
      against its package, path, role and callers. Skip and report stale,
      ambiguous or already applied proposals. Keep the original numbering and
      continue with unaffected selections.
- [ ] Follow the request and repository policy for public names. Preserve
      existing public contracts by default. For an explicit migration without
      compatibility aliases, update all in-scope consumers and drop the old name.
- [ ] Use symbol-aware renaming where available. Update references, type imports,
      re-exports, templates, tests, examples, JSDoc, and affected documentation
      across languages. Regenerate derived files through their owning tools.
- [ ] Search for both spellings and old paths. Check remaining matches individually
      for intentional aliases, unrelated symbols, or historical records. Check
      new names for collisions and shadowing.
- [ ] Inspect the diff for behavior changes. Check object shorthand, serialized
      fields, plugin IDs, routes, and package subpaths. Map a renamed binding
      back to any required external key and verify a sample payload.
- [ ] Revisit the case that motivated the rename. For example, set the same
      flag twice to distinguish assignment from toggling, or count repeated
      instances of a shared resource. Verify the name describes the result.
- [ ] Run the repository's applicable formatting, lint, type-check, and focused
      test commands. Run type checks directly. For changed package entries,
      build and verify runtime exports and emitted declarations from each affected
      entry. Check documentation builds or browser flows when affected.
- [ ] Report the changes, public migration impact, intentional old names, and
      checks actually run, including failures or skipped checks that matter.
