---
name: theme-color
description: Design, migrate, normalize, or review frontend colors and theme tokens across CSS, SCSS, Vue styles, charts, Canvas, and SVG. Use for dark mode, semantic color variables, hard-coded color cleanup, alpha/hex normalization, contrast checks, or Chinese prompts such as "颜色规范", "主题变量", "暗色模式", and "整理颜色字面量".
---

# Theme Color

Use this skill to preserve color meaning across light/dark themes and rendering
boundaries. Inspect the project's existing token definitions and computed theme
values before introducing names or replacing literals.

**Core constraint:** A color refactor must preserve rendered channels, alpha,
theme semantics, selectors, and component behavior unless a visual redesign is
explicitly requested.

## Workflow

For review only, leave files unchanged. Report each finding with its location,
trigger, evidence, impact, proposed fix and verification method. For requested
changes, apply the relevant steps below and verify the result.

- [ ] Locate global and local color tokens, theme selectors, component styles,
      utility-framework theme config, and script-side palettes.
- [ ] Classify each color as semantic UI color, fixed brand/decorative color,
      status color, data-visualization palette, or rendering-boundary value.
- [ ] Reuse or add the narrowest correct token; normalize literals only when the
      task includes formatting or migration.
- [ ] Compare computed light and dark values and inspect representative pages in
      both themes.

## Token Selection

Use this order:

1. Existing semantic tokens for page surfaces, text, borders, interaction,
   focus, disabled states, and success/warning/danger feedback.
2. Existing fixed scales for brand marks, decoration, legends, and colors that
   must remain identical across themes.
3. Existing RGB-channel or alpha-capable tokens for translucent backgrounds,
   borders, shadows, and glows.
4. A module-local semantic token when the global system cannot express a stable
   domain meaning.
5. A literal only when the value is intentionally one-off or cannot cross the
   relevant rendering boundary as a CSS variable.

- Do not replace a theme surface with a fixed white/black/palette value merely
  because it looks correct in one theme.
- Distinguish theme-aware inverse text from text that must remain permanently
  white or black on a fixed brand surface.
- Keep status semantics separate from decorative palettes. Purple or cyan is not
  a substitute for the application's success, warning, or danger contract.
- Reuse the project's existing glass, overlay, border, and shadow token family
  rather than mixing parallel naming systems within one component.

## Fixed And Script-Side Colors

- Keep fixed scales unchanged across theme selectors. If a nominally fixed token
  changes in dark mode, treat it as semantic until the token system is migrated.
- CSS variables may not work inside ECharts options, Canvas operations, SVG data,
  mock payloads, or third-party SDK configuration. When an API needs a concrete
  color, resolve the token on the renderer's element or container within the
  active theme. Refresh the value on theme changes if the renderer stays mounted.
  Keep intentionally fixed colors in a named script palette.
- Do not mechanically replace colors inside URLs, data URLs, SVG `url(#id)`
  references, or third-party static assets.
- Ensure `var(--token, fallback)` uses a fallback with the same meaning and
  expected value. Prefer defining a required missing token over hiding the
  problem with an unrelated fallback.

## Literal Normalization

When the task explicitly includes color-literal normalization:

- Preserve RGB channels, token names, selectors and style structure. Establish
  whether alpha requires exact equality or the project accepts byte round trips.
- Write opaque hex in lowercase. Preserve valid short hex such as `#fff`; do not
  expand it only for consistency.
- Prefer `rgba(...)` for statically convertible alpha colors. For exact
  preservation, keep the source when no exact decimal is available. With
  byte precision, allow up to three decimals only if rounding the result times
  255 restores the original byte. For [CSS hex alpha](https://www.w3.org/TR/css-color-4/#hex-notation),
  `#00000080` has alpha `128/255`. The approximation `0.502` recovers byte 128.
  Keep existing decimal precision, trimming only trailing zeros.
- Treat an originally opaque color as opaque. Keep dynamic channels or alpha in
  their original form when a static conversion would change the value.
- Preserve CSS keywords such as `transparent`, `white`, and `black` unless the
  task is a semantic-token migration rather than a format-only cleanup.
- In a Vue SFC color-format task, limit edits to the style block unless the user
  also requested template, script, or palette changes.

## Contrast

For each theme and state, resolve the actual background first, including
overlays. Composite translucent foregrounds over that background before
calculating relative luminance. For gradients or images, check the lowest
contrast under the content. Record effective foreground, background, state,
ratio, threshold and result. Compare the unrounded ratio to the threshold.

For WCAG 2.2 AA (checked 2026-12-13):

- [Text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
  needs 4.5:1, or 3:1 for large text (18 pt or 14 pt bold and above).
- [Required control boundaries, states and meaningful graphics](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
  need 3:1 against adjacent colors. Account for exceptions such as inactive controls.
- Check [non-color cues](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
  for status and errors. Report issues without redesigning a format-only task.

## Styling Boundaries

- Prefer the project's configured utility framework for local layout and simple
  color/state application. Use CSS/SCSS for complex selectors, keyframes,
  third-party overrides, or shared cross-node behavior.
- Keep module-only colors local with a meaningful prefix. Promote them globally
  only after their semantics are stable across modules.
- When a color token changes meaning rather than only representation, treat it as
  a visual change and verify accessibility contrast and affected components.

## Anti-Patterns

- Replacing semantic backgrounds or text with a fixed palette value.
- Creating a second token with the same meaning because its current value differs.
- Changing the length of a literal retained as hex or exceeding the agreed
  alpha precision during a format-only refactor.
- Assuming CSS variables work in every chart, canvas, SVG, or SDK boundary.
- Defining theme-specific overrides for a color that is supposed to remain fixed.

## Delivery Check

- Compare computed colors in light and dark themes, including hover, active,
  focus, disabled, status, overlay, and selected states.
- Inspect at least one representative light page and dark page for contrast,
  borders, shadows, and status communication.
- Search changed files for remaining equivalent literals, undefined variables,
  incompatible fallbacks, and script-side consumers.
- Run formatting, lint, typecheck, build, and the project's visual checks relevant
  to the changed styles.
