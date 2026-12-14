import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./check-skills.ts', import.meta.url))
// The temporary project has no node_modules, so resolve tsx from this module.
const tsx = import.meta.resolve('tsx')
const entry = 'skills/demo/SKILL.md'
const adapter = 'skills/demo/agents/openai.yaml'
const guide = 'skills/demo/references/guide.md'
const index = '## Skills\n\n- [`demo`](./skills/demo/SKILL.md)\n'
const header = '---\nname: demo\ndescription: Demonstrate validation.\n---\n'
const prompt = `interface:
  display_name: Demo
  short_description: Demonstrate skill validation
  default_prompt: Use $demo to validate this project.
`
const cases = [true, false].map(should_trigger => ({
  id: String(should_trigger),
  skill: 'demo',
  prompt: 'Example task',
  setup: 'Example project',
  expected: 'Expected behavior',
  should_trigger,
}))

function run(t: TestContext, overrides: Record<string, string> = {}) {
  const cwd = mkdtempSync(join(tmpdir(), 'check-skills-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const files = {
    'README.md': index,
    'evals/cases.json': JSON.stringify({ cases }),
    [entry]: header + '[Guide](references/guide.md)\n\n`[sample](missing.md)`',
    [adapter]: prompt,
    [guide]: '[Example](nested/example.md#details)',
    'skills/demo/references/nested/example.md':
      '# Details\n\n[Guide](../guide.md)',
    ...overrides,
  }
  for (const [name, contents] of Object.entries(files)) {
    const path = join(cwd, name)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, contents)
  }
  return spawnSync(process.execPath, ['--import', tsx, script], {
    cwd,
    encoding: 'utf8',
  })
}

test('accepts reachable cycles and ignores links inside code', t => {
  const result = run(t)
  assert.equal(result.status, 0, result.stderr)
})

const failures: [string, Record<string, string>, RegExp][] = [
  [
    'misspelled reference',
    { [entry]: header + '[Guide](references/guied.md)' },
    /Broken link/,
  ],
  ['orphan cycle', { [entry]: header + 'No links' }, /Unreachable reference/],
  [
    'unlinked reference data',
    { 'skills/demo/references/schema.json': '{}' },
    /schema.json: Unreachable reference/,
  ],
  [
    'link outside the installed skill',
    { [guide]: '[Readme](../../../README.md)' },
    /Link outside skill/,
  ],
  [
    'longer skill name in prompt',
    { [adapter]: prompt.replace('$demo', '$demo-extra') },
    /must mention \$demo/,
  ],
  ['invalid adapter YAML', { [adapter]: 'interface: [' }, /openai.yaml/],
  [
    'missing adapter field',
    { [adapter]: 'interface: {}' },
    /Missing interface.default_prompt/,
  ],
  [
    'invalid frontmatter YAML',
    { [entry]: header.replace('demo', '[') },
    /SKILL.md/,
  ],
  [
    'empty description',
    { [entry]: header.replace('Demonstrate validation.', "''") },
    /description/,
  ],
  [
    'directory mismatch',
    { [entry]: header.replace('demo', 'other') },
    /Expected name/,
  ],
  [
    'name collision',
    { 'skills/other/SKILL.md': header + 'Example' },
    /Duplicate skill name/,
  ],
  [
    'old UnoCSS name',
    { 'skills/unocss/SKILL.md': header.replace('demo', 'unocss') + 'Example' },
    /conflicts with antfu/,
  ],
  [
    'oversized body',
    { [entry]: header + 'Example\n'.repeat(501) },
    /500 lines/,
  ],
  [
    'missing index entry',
    { 'README.md': '## Skills\n' },
    /Missing skill entry/,
  ],
  [
    'duplicate index entry',
    { 'README.md': index + '- [demo](skills/demo/SKILL.md)' },
    /Duplicate skill entry/,
  ],
  [
    'non-array cases',
    { 'evals/cases.json': JSON.stringify({ cases: {} }) },
    /Expected a cases array/,
  ],
  [
    'non-object case',
    { 'evals/cases.json': JSON.stringify({ cases: [...cases, null] }) },
    /Expected a case object/,
  ],
  [
    'missing negative case',
    { 'evals/cases.json': JSON.stringify({ cases: cases.slice(0, 1) }) },
    /should_trigger=false/,
  ],
  [
    'outdated skill name in cases',
    {
      'evals/cases.json': JSON.stringify({
        cases: [...cases, { ...cases[0], id: 'extra', skill: 'old-name' }],
      }),
    },
    /unknown skill "old-name"/,
  ],
]

for (const [name, overrides, message] of failures) {
  test(`rejects ${name}`, t => {
    const result = run(t, overrides)
    assert.equal(result.status, 1)
    assert.match(result.stderr, message)
  })
}
