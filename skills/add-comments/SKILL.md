---
name: add-comments
description: Add, review, or normalize source comments in JS, TS, MJS, MTS, TSX, Vue SFCs, and .env files using ntnyq's conventions. Use for multiline JSDoc on constants, utilities, types, interfaces, Vue props, and composable options, npm API examples, environment variable comments, or explanations for complex logic and magic numbers. Also use for prompts such as "补注释", "统一 JSDoc", "给 Props 加注释", or "补环境变量说明".
---

# Add Comments

## Find Declarations to Document

For review only, leave files unchanged. Report each finding with its location,
trigger, evidence, impact, proposed fix and verification method. For requested
changes, apply the relevant steps below and verify the result.

- Use the requested files or repository scope. For a repository-wide pass, look
  for `.js`, `.ts`, `.mjs`, `.mts`, `.tsx`, `.vue`, `.env`, and `.env.*` files.
  For dotenv, default to tracked templates such as `.env.example` and files
  the user explicitly names. Include local, ignored or live configurations only
  when requested.
- Skip automatically generated content, minified or compressed content, and
  vendored third-party code. Apply these exclusions to entire files and
  individual sections, even in priority paths.
- Exclude test code from comment edits unless the user explicitly asks to
  document it. This includes test helpers and inline tests, even in priority
  paths.
- Skip example code under `**/examples/**` and `**/playground/**` unless the
  user explicitly asks to document it. Apply this rule even in priority paths
  and during repository-wide edits.
- Skip JSDoc edits in configuration files, including `**/*.config.*`, even in
  priority paths. The rules for `//` comments and dotenv `#` comments still apply.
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

- Use multiline JSDoc for declaration and member documentation, even for one
  sentence. Expand only those blocks, preserving their text, tags and attachment.
- Leave expression annotations, tool directives and line-sensitive comments
  untouched. Keep `return /** @type {number} */ (x)` and
  `throw /** @type {Error} */ (err)` inline, including the original parentheses.
  A [line break in a comment](https://tc39.es/ecma262/multipage/ecmascript-language-lexical-grammar.html#sec-comments)
  can end the return statement or make the throw invalid.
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
- Trace the package's public root and subpaths through `exports` or legacy
  entries and barrel re-exports. Add an `@example` at the implementation of
  each reachable public function (including default and arrow exports) and
  public method in scope. Skip exports confined to internal source modules.
- Use a fenced `typescript` or `javascript` snippet with a real call and a
  representative result or effect. Use the consumer-visible name and public
  import path. Check the example against the signature and behavior, and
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
structure. Check syntax and exercise affected return and throw paths, including
the identity of the thrown object. For each edited dotenv file, compare the
original and updated assignment text locally, including quoting, whitespace
and multiline values. Check ignored files directly. Report only key names and
counts, never values or raw diffs. Run the relevant format and lint checks. When editing
type-bearing JSDoc, run the relevant type check directly and preserve its output
and exit status. Report any required comments you could not finish from the
available evidence.
