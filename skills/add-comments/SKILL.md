---
name: add-comments
description: Add, review, or normalize source comments in JS, TS, MJS, MTS, TSX, Vue SFCs, and .env files using ntnyq's conventions. Use for multiline JSDoc on constants, utilities, types, interfaces, Vue props, and composable options, npm API examples, environment variable comments, or explanations for complex logic and magic numbers. Also use for prompts such as "补注释", "统一 JSDoc", "给 Props 加注释", or "补环境变量说明".
---

# Add Comments

## Find Declarations to Document

- Use the requested files or repository scope. For a repository-wide pass, look
  for `.js`, `.ts`, `.mjs`, `.mts`, `.tsx`, `.vue`, `.env`, and `.env.*` files.
  Search for dotenv files separately within that scope so hidden and Git-ignored
  files such as `.env.local` and `.env.production.local` are included. Skip
  generated and vendored code in both searches.
- Exclude test code from comment edits unless the user explicitly asks to
  document it. This includes test helpers and inline tests, even in priority
  paths.
- Prioritize `**/{constants,utils,types}/**/*.{js,ts,mjs,mts,tsx,vue}` and
  `**/{constants,utils,types}.{js,ts,mjs,mts,tsx,vue}`, including root-level
  matches. Document each top-level object, constant, function, type alias, and
  interface in those files, whether exported or local. Apply the same rules to
  top-level declarations covered by the request in other files.
- Check the surrounding code, callers, schemas, tests, and existing docs for
  domain meaning, units, defaults, and edge cases. If a contract remains
  unclear, report the declaration that needs clarification and omit unsupported
  claims.

## Write JSDoc

- Use multiline JSDoc for every `/** ... */` documentation block, even a
  one-sentence description. Expand existing single-line JSDoc in place and
  preserve its text, tags, and attachment. Keep expression annotations such as
  `@type` casts immediately before the same parenthesized expression. In a
  repository-wide pass, check for single-line JSDoc outside the priority paths
  too.
- Put new declaration and member documentation immediately above the declaration
  or member. Follow the surrounding language and punctuation. Explain the
  contract, units, sentinel values, or domain meaning a reader needs. For
  enum-like `as const` objects, document the collection and each directly
  declared member.
- Give every interface field its own multiline JSDoc, including optional,
  readonly, and callable fields. Document inherited fields at their original
  declarations when those declarations are in scope.
- Add `@param name - ...` for parameter roles or constraints, `@returns` for
  meaningful results or edge cases, and `@template` when a type parameter's role
  needs explanation. Use JSDoc type syntax in JavaScript where it serves the
  repo's tooling. In TypeScript, describe what the signature leaves implicit.
- Add `@default` for an established default when a field or option is omitted.
  Verify it against the implementation or schema. An optional field alone
  supplies no evidence of a default.

## Document npm Exports

- Identify the package that owns each file. Use that package's manifest, public
  entry points, and publishing setup to distinguish npm libraries from apps and
  playgrounds. Make this decision independently for each workspace package.
- In an npm library, give every exported function or method in scope at least one
  `@example`, including default exports and exported arrow functions as well as
  public methods of exported objects and classes. Follow local barrel re-exports
  to the original declaration so the example lives with the implementation.
- Use a fenced `typescript` or `javascript` snippet with a real call and a
  representative result or effect. Import from a verified public package entry
  when available. Check the example against the signature and behavior, and
  update stale examples in place.

````ts
/**
 * Reads the first item without collecting the remaining values.
 * @template T - The type of each item in the iterable.
 * @param items - Items to read from.
 * @returns The first item, or `undefined` when the iterable is empty.
 *
 * @example
 *
 * ```typescript
 * import { firstItem } from '@example/collections'
 *
 * const first = firstItem(['draft', 'published'])
 * console.log(first) // => 'draft'
 * ```
 */
export function firstItem<T>(items: Iterable<T>): T | undefined {
  for (const item of items) {
    return item
  }
  return undefined
}
````

## Document Vue Props and Composable Options

- Give every field of an SFC's `interface Props` a multiline JSDoc block in the
  script. Document the prop's role for callers and check defaults in
  `withDefaults`, reactive props destructuring, or the runtime prop declaration.
- In `**/composables/**/use*.ts`, give every field of an options or configuration
  interface a multiline JSDoc block. Check the composable's argument handling
  for defaults and use the existing types and structure.

```ts
interface Props {
  /**
   * Accessible label for the language picker.
   */
  label: string

  /**
   * Whether to offer automatic language detection.
   * @default false
   */
  allowAuto?: boolean
}

withDefaults(defineProps<Props>(), { allowAuto: false })
```

## Explain Environment Variables and Complex Logic

- Place a `#` comment immediately above every dotenv assignment, including
  entries with empty values and entries in templates. Explain which feature uses
  the key and any verified requirement, unit, or fallback. Reuse an accurate
  per-variable comment and update incomplete comments in place. Keep existing
  keys, values, quoting, and multiline assignments intact. Keep secret values
  out of comments, examples, and summaries.
- Use an ordinary `//` comment before or next to a complex branch or magic-number
  check. Explain where the number comes from, its unit, or why the special case
  exists. Keep comments next to the logic they explain.

```dotenv
# Time in milliseconds the worker waits between polling attempts.
WORKER_POLL_INTERVAL_MS=5000
```

## Verify the Edit

Review the diff for declaration and field coverage, multiline JSDoc, accurate
tags, and per-assignment dotenv comments. Keep the edit limited to comments and
their whitespace. Preserve code behavior, existing tool directives, and Vue SFC
structure. Run the repository's relevant format and lint checks. When editing
type-bearing JSDoc, run the relevant type check directly and preserve its output
and exit status. Report any required comments you could not finish from the
available evidence.
