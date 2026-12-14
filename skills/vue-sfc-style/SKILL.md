---
name: vue-sfc-style
description: Write, refactor or review Vue single-file components (.vue), including props, emits, v-model, scoped slots, templates and component-local reactivity. Use for Vue 组件规范 and SFC 风格. Exclude standalone route guards, application data flows and unrelated composables.
---

# Vue SFC Style

Use this skill for `.vue` component work. Prefer readable component contracts, typed Composition API, and templates that make user flows clear.

**Core constraint:** Keep each component's public contract, source state, derived
state, side effects, and user-visible states explicit and easy to scan.

## Scope

- Apply this skill to individual `.vue` files, component contracts, reactivity,
  templates, slots, accessibility, and component-local styling decisions.
- Keep application routing, feature architecture, stores, and package publication
  outside this skill unless they directly change the component contract.

## Workflow

For review only, leave files unchanged. Report each finding with its location,
trigger, evidence, impact, proposed fix and verification method. For requested
changes, apply the relevant steps below and verify the result.

- [ ] Inspect the component's callers, nearby SFCs, Vue version, UI system, and
      configured formatter and linter.
- [ ] Define props, emits, models, slots, exposed APIs, state ownership, derived
      values, and side effects before reshaping the template.
- [ ] Implement one focused component using the repository's Composition API and
      styling conventions.
- [ ] Review template states, accessibility, reactivity choices, and component
      boundaries, then run the delivery checks.

## Component Shape

- Prefer `<script setup>` with TypeScript. Let the configured formatter or linter
  determine the order of the `setup` and `lang="ts"` attributes.
- Order blocks as script, template, then style when styles are needed.
- Keep component contracts near the top: imports, props, emits, model, slots, refs/state, computed values, functions, watchers/lifecycle, expose.
- Check both Vue and the SFC compiler. Use the supported
  [script setup macros](https://vuejs.org/api/sfc-script-setup.html) and
  [template refs](https://vuejs.org/guide/essentials/template-refs.html)
  (Vue 3, checked 2026-12-13).
  - 3.3+ supports typed `defineSlots` and named event tuples. On earlier
    versions use `useSlots()` and call signatures for typed emits.
  - 3.4+ supports stable `defineModel`. Otherwise keep explicit props and emits.
  - 3.5+ enables reactive props destructuring by default and provides
    `useTemplateRef()`. On older defaults use the props object, `withDefaults`
    and matching typed refs.
- Keep a component focused. Extract child components only when it reduces template noise, isolates a meaningful UI unit, or enables reuse.

## Props, Emits, Models

- Type props and emits with the syntax supported by the project.
- Keep small local prop shapes inline in `defineProps<{ ... }>()`.
- When a component has three or more props, prefer an `interface Props` above
  `defineProps<Props>()` so the contract remains easy to scan. Whenever
  `interface Props` is used, give each field a concise multiline JSDoc comment
  about its domain meaning. Verify runtime defaults before adding `@default`.
- Name a reusable local component props type `Props`; do not include the component
  name, such as `AppProps`. Use `XxxProps` only when exporting the type as part of
  a public API.
- Spell identifier abbreviations as ordinary words in prop and named-model
  names: use `userId` and `selectedUserIds`, not `userID` or
  `selectedUserIDs`. This also produces natural kebab-case template attributes.
- Declare supported event tuples directly in `defineEmits<{ ... }>()`; do not create a
  separate local `Emits` type solely for the macro.
- Preserve the parent's model. Plain `v-model` uses `modelValue` and
  `update:modelValue` (`defineModel<T>()`). A parent using `v-model:visible`
  expects `visible` and `update:visible` (`defineModel<boolean>('visible')`).
  Avoid introducing a model for child-owned state.
- Use events for user intent (`submit`, `reset`, `delete`, `applyPreset`) rather than leaking DOM details.
- Keep prop names domain-specific and avoid boolean prop pairs that can conflict.
- Declare prop defaults at the prop boundary. Use factory functions for mutable
  values such as arrays and objects in `withDefaults`. Use defaults in reactive
  props destructuring when the project uses that syntax and its compiler
  supports it.

## Slots And Public Instance APIs

- On Vue 3.3+, declare named slots with `defineSlots`, including optional slots and slot
  props. Use `() => VNode[]` for slots without props.
- Assign the macro result to `slots` when the template needs to test slot
  presence, then use `slots.default`, `slots.footer`, or bracket access for
  hyphenated names.
- Do not use implicit `$props`, `$emit`, `$emits`, or `$slots` in templates.
  Declare the contract in `<script setup>` and use the declared prop, `emit`, or
  `slots` binding directly.
- Use `defineExpose` only for the smallest imperative API a parent genuinely
  needs, such as refreshing an independently owned panel.

## Reactivity

- Prefer `shallowRef` for primitives, opaque values, and data updated by replacing
  the root value. Use `ref` when nested object or array mutations must be reactive.
- Use `computed` for derived state. Do not mirror props into state unless local mutation is required.
- Use `watch` only for side effects or synchronization. Prefer computed values for derivation.
- Use lifecycle hooks for real lifecycle work, not for ordinary initialization that can happen synchronously.
- Prefer composables for browser APIs, async workflows, validation engines, media handling, storage, and reusable state.

For [async watcher cleanup](https://vuejs.org/guide/essentials/watchers.html#side-effect-cleanup)
(checked 2026-12-13), register invalidation before awaiting work. Vue 3.5+
requires synchronous registration for `onWatcherCleanup`. The callback's
`onCleanup` works across Vue 3 versions. Abort cancellable work and guard all
state writes even when the underlying request ignores cancellation.

```ts
watch(
  () => props.id,
  async (id, _, onCleanup) => {
    const controller = new AbortController()
    const { signal } = controller
    onCleanup(() => controller.abort())
    loading.value = true
    error.value = null
    try {
      const result = await loadItem(id, { signal })
      if (!signal.aborted) item.value = result
    } catch (cause) {
      if (!signal.aborted) error.value = cause
    } finally {
      if (!signal.aborted) loading.value = false
    }
  },
)
```

## Template Style

- Keep templates declarative and scan-friendly.
- Omit `props.` only when the expression resolves to the same binding. Check
  `v-for` aliases, scoped slot parameters, destructuring and script locals.
  In `<span v-for="label in labels" :key="label">{{ props.label }}|{{ label }}</span>`,
  keep the prefix or rename the loop variable within scope. With a parent
  label of `总计` and one item `A`, the output must remain `总计|A`.
- Keep `props.foo` access in scripts when the props object improves clarity; do not
  destructure props merely to satisfy the template rule.
- Prefer `v-if`/`v-else` states that show empty, loading, error, and success clearly.
- Use stable keys, usually domain IDs.
- Keep slot forwarding and dynamic slots typed and localized.
- Avoid heavy expressions in templates. Move non-trivial logic to computed values or small functions.
- Use project UI components and icon conventions before adding raw markup.
- Keep accessibility in the component contract: labels, button types, keyboard behavior, focus, and disabled states.

## Dialog And Drawer Components

- Prefer the application's existing command-style alert, confirm, or prompt API
  for simple confirmations. Create a component when the surface owns a form,
  list, media editor, fullscreen interaction, or another meaningful UI contract.
- Prefix independently reusable component symbols with their surface role, such
  as `DialogResourcePicker` and `DrawerResourcePreview`; avoid suffix forms such
  as `ResourcePickerDialog`.
- Inside a dedicated `dialogs/` or `drawers/` directory, omit the redundant role
  from the filename (`dialogs/ResourcePicker.vue`) while retaining it in the
  imported component symbol (`DialogResourcePicker`). Outside such a directory,
  keep the role prefix in both filename and symbol.
- A component that happens to render a dialog or drawer internally is not
  automatically a dialog/drawer component; name it for its primary public
  responsibility.
- After a component rename, search for the old filename, import symbol, exports,
  and template tags so no stale reference remains.

## Styling

- Prefer the repository's existing styling system: UnoCSS, Tailwind CSS, Nuxt UI `ui` props, scoped CSS, or local design tokens.
- When UnoCSS or Tailwind CSS is installed, prefer atomic utility classes over writing styles in a `<style>` block.
- Keep class lists organized by layout, spacing, size, color, and state according to the formatter/linter.
- Avoid component-local CSS when utilities or existing primitives express the design more directly.
- Add stable dimensions for fixed-format controls, grids, cards, canvas/SVG areas, previews, and toolbars.
- When UnoCSS is configured, use the `unocss-style` skill if available for utility syntax,
  extraction, units, shortcuts, and responsive variants. Use `theme-color` for
  semantic color tokens and light/dark-theme decisions.

## Anti-Patterns

- Mutating props, mirroring derived values with watchers, or hiding side effects
  inside computed values.
- Shortening a prop reference across a shadowing scope or moving complex logic
  into template expressions.
- Adding a style block that duplicates installed utility classes or existing UI
  primitives.

## Delivery Check

For component changes, run the relevant checks:

- `pnpm lint`
- `pnpm typecheck` or the repository's equivalent, run directly. With a local
  `vue-tsc` and no typecheck script, use `pnpm exec vue-tsc --noEmit`.
- `pnpm test` for logic-heavy components/composables
- Browser inspection for visual or interactive changes.
- Confirm each `ref` or `shallowRef` matches how its value is mutated.
- Render with distinct prop and local values. Check parent updates, slot scope,
  rapid input changes and unmount during pending work.
