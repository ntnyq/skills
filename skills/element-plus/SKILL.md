---
name: element-plus
description: Write or review Element Plus components, including ElDialog wrappers, ElForm validation and ElTable sorting. Apply when explicitly requested or confirmed by the target code, its wrappers or project dependencies. Exclude dialogs and forms built only with other UI kits such as Nuxt UI.
---

# Element Plus

Use this skill for component-level conventions on top of Element Plus. Inspect
the installed Element Plus version and the application's existing wrappers,
icons, form helpers, table utilities, and test contracts before editing.

**Core constraint:** Preserve product behavior and existing public component
contracts; these conventions do not authorize replacing project wrappers or
changing API values for display convenience.

## Workflow

For review only, leave files unchanged. Report each finding with its location,
trigger, evidence, impact, proposed fix and verification method. For requested
changes, apply the relevant steps below and verify the result.

- [ ] Inspect the Element Plus version, nearby components, global defaults,
      wrappers, icon system, UnoCSS/CSS setup, and tests.
- [ ] Identify each control's state owner, validation contract, loading/error
      states, and accessibility requirements.
- [ ] Apply the smallest convention-preserving change without duplicating a
      project wrapper or rewriting unrelated columns.
- [ ] Run lint, Vue typecheck, targeted tests, and browser inspection for changed
      visual or interactive behavior.

## Buttons

- Give a text button an explicit `type` or bound `:type`; use `type="default"`
  when no semantic variant applies.
- When a button uses the project's Font Awesome convention with a leading icon
  and visible text, use `mr-1.5` between icon and text and wrap the text in a
  `span`. Preserve a different icon system's established spacing component or
  class instead of forcing Font Awesome markup.
- Give icon-only buttons an accessible name with `aria-label` or
  `aria-labelledby`. Use a tooltip for optional supplemental help.
- Guard in-flight actions in the handler and derive loading and disabled states
  from that workflow so repeated activation uses the same guard.

```vue
<ElButton type="default">
  <i class="fas fa-check mr-1.5" />
  <span>Confirm</span>
</ElButton>
```

## Dialogs

- Default new dialogs to `append-to-body` and `align-center`. Preserve supported
  custom targets. Since Element Plus 2.4.3, [append-to](https://element-plus.org/en-US/component/dialog.html#attributes)
  takes precedence over `append-to-body` (checked 2026-12-13). A forwarded
  `appendTo: '#overlay'` still targets that element after a later `append-to-body`.
- For a body-only contract, disable automatic [attribute fallthrough](https://vuejs.org/guide/components/attrs.html#disabling-attribute-inheritance)
  and filter both `appendTo` and `append-to` from forwarded props and `$attrs`.
  Forward supported attributes once. Put fixed props after the filtered
  spread and keep model values and update listeners under the wrapper's control.
- Verify teleport implications for scoped styles, focus, test mounting, and
  nested overlays before changing an existing dialog.
- In a dialog review, name the prop and update event at each boundary.
  Explain which forwarded attributes reach the inner dialog, the effective
  mount target and whether the contract permits a custom container. State
  what would need filtering if the wrapper requires mounting to the body.
- Check callers. Keep `modelValue` / `update:modelValue` for plain `v-model`
  and `visible` / `update:visible` for `v-model:visible`. On Vue 3.4+ bind
  `const open = defineModel<boolean>()` or `defineModel<boolean>('visible')`
  respectively to the inner `<ElDialog v-model="open">`. On older versions
  relay the prop and event explicitly. Keep a single visibility owner.
- For local visibility, prefer the project's VueUse `useToggle` convention when
  VueUse is already available. Use `isVisible` for one surface and a specific
  `isXxxVisible`/`setIsXxxVisible` pair when several overlays coexist.
- Keep a failed async confirmation open for retry. Close, notify success, and
  refresh only after the action succeeds.

For editable dialogs, follow the [form and close example](references/edit-dialog.md)
for validation, retry, unsaved changes and focus restoration. Route footer
cancel through the same check as `before-close`.

## Inputs And Forms

- Give textarea inputs an explicit row count and `resize="none"` unless manual
  resizing is part of the requested UX. Do not add a meaningless `clearable`
  prop to a textarea.
- Keep the `ElForm` model, rules, and form ref explicit. Acquire the submit
  guard before awaiting validation. Start the request after validation succeeds
  and release the guard in `finally`, including when validation fails.
- Make visible required/optional/unique guidance agree with the actual rules,
  length limits, accepted file types, and server contract.
- Keep complex payload construction, deep cloning, and API field conversion out
  of the template.
- Map server field errors to the form model's `prop` paths. Show unmapped
  failures at form level. Retain input on failure, clear stale errors on
  correction and reset validation and draft state when reopening.

## Table Columns

Every ordinary business column should declare:

- a `label` and the row model's data `prop`;
- an explicit `align` based on content semantics; and
- either a numeric bound `:width` or `:min-width`.

Selection, index, expand, and synthetic action columns may lack a data `prop`,
but they still need a useful label when visible, alignment, and an intentional
width.

- Use `min-width` for variable-length names, titles, descriptions, and accounts;
  align these left in most tables.
- Use fixed `width` for status, time, numeric, enum, media, and action columns;
  align these center unless the product meaning suggests otherwise.
- Bind numeric widths (`:width="120"`, `:min-width="180"`) rather than passing
  pixel or percentage strings.
- Treat 90 for indexes, 120 for short statuses, 140–160 for short categories,
  200 for date-times, and 100 for compact action menus as starting points, not
  universal requirements.
- Do not add `show-overflow-tooltip` by default. Prefer an appropriate minimum
  width, a summary, a detail route, or a dedicated preview for long content.
- For server sorting, use `sortable="custom"` and map row keys to allowed API
  keys at the request boundary, e.g. `updatedAt` to `updated_at`. Clear the
  sort key and direction on a null order or restore the specified default.
- Keep status values in their original numeric/union form and compare them with
  constants. Numeric zero is a valid status and filter value.
- Prefer API-provided formatted time fields or one shared formatter; do not
  scatter date-format strings through table templates.
- Keep row-action visibility and disabled/loading state explicit. Destructive
  actions still require the application's confirmation flow.

```vue
<ElTableColumn :min-width="180" prop="name" label="Name" align="left" />

<ElTableColumn
  :width="200"
  prop="updatedAt"
  label="Updated at"
  align="center"
  sortable="custom"
/>
```

## Delivery Check

- Exercise both the actual parent binding and the rendered Teleport target.
  Test the close icon, backdrop, Escape and footer cancel with unsaved data.
  Check focus return, validation failure, server errors, retry and reopen.
- Confirm each changed column has meaningful data semantics, alignment, width,
  ascending, descending and cleared sorting, and empty-value rendering.
- Run the project's lint and typecheck scripts and targeted tests. Verify the
  accessible names and test repeated submits during async form validation.
