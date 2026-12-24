import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { marked, type Token } from 'marked'
import { parse } from 'yaml'

const errors: string[] = []
const names = new Set<string>()
const skills = readdirSync('skills', { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)

function report(file: string, message: string) {
  errors.push(`${file}: ${message}`)
}

function read(file: string) {
  return readFileSync(file, 'utf8')
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function checkMetadata(folder: string, file: string) {
  const source = read(file)
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source)
  if (!match) throw new Error('Missing YAML frontmatter')
  const metadata: unknown = parse(match[1])
  const { name, description } = isRecord(metadata) ? metadata : {}
  if (
    !nonempty(name)
    || name.length > 64
    || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)
  )
    report(file, 'Invalid skill name')
  if (name !== folder) report(file, `Expected name "${folder}"`)
  if (typeof name === 'string') {
    if (names.has(name)) report(file, `Duplicate skill name "${name}"`)
    names.add(name)
  }
  if (name === 'unocss')
    report(file, 'Name conflicts with antfu/skills. Use unocss-style')
  if (
    !nonempty(description)
    || [...description].length > 1024
    || /[<>]/.test(description)
  )
    report(
      file,
      'Expected a description of 1–1024 characters without angle brackets',
    )

  const body = source.slice(match[0].length).trim()
  if (!body || body.split(/\r?\n/).length > 500)
    report(file, 'Expected 1–500 lines of instructions')
  return body
}

function checkAdapter(folder: string, file: string) {
  const adapter: unknown = parse(read(file))
  const fields =
    isRecord(adapter) && isRecord(adapter.interface) ? adapter.interface : {}
  for (const field of ['display_name', 'short_description', 'default_prompt'])
    if (!nonempty(fields[field])) report(file, `Missing interface.${field}`)
  const prompt = fields.default_prompt
  if (nonempty(prompt) && !prompt.match(/\$[\w-]+/g)?.includes(`$${folder}`))
    report(file, `default_prompt must mention $${folder}`)
}

function links(tokens: Token[], file: string) {
  const results: { target: string; label: string }[] = []
  marked.walkTokens(tokens, token => {
    if (token.type !== 'link' && token.type !== 'image') return
    const href = token.href.split(/[?#]/)[0]
    if (!href || /^(?:[a-z][\w+.-]*:|\/\/)/i.test(href)) return
    const target = resolve(dirname(file), decodeURIComponent(href))
    if (!statSync(target, { throwIfNoEntry: false })?.isFile()) {
      report(file, `Broken link to ${token.href}`)
      return
    }
    results.push({ target, label: token.text.replaceAll('`', '') })
  })
  return results
}

function checkReferences(entry: string, body: string) {
  const root = resolve(dirname(entry))
  const reachable = new Set<string>()
  // Traverse only documents reachable from the entry, even when references form cycles.
  const pending = new Set([resolve(entry)])
  for (const file of pending) {
    const source = file === resolve(entry) ? body : read(file)
    for (const { target } of links(marked.lexer(source), relative('.', file))) {
      if (!target.startsWith(root + sep)) {
        report(
          relative('.', file),
          `Link outside skill: ${relative('.', target)}`,
        )
        continue
      }
      reachable.add(target)
      if (target.endsWith('.md')) pending.add(target)
    }
  }
  const references = join(root, 'references')
  if (!statSync(references, { throwIfNoEntry: false })) return
  const files = readdirSync(references, { encoding: 'utf8', recursive: true })
  for (const name of files) {
    const file = join(references, name)
    if (statSync(file).isFile() && !reachable.has(file))
      report(relative('.', file), 'Unreachable reference')
  }
}

function checkIndex(file: string) {
  const tokens = marked.lexer(read(file))
  const start = tokens.findIndex(
    token => token.type === 'heading' && token.text === 'Skills',
  )
  const heading = tokens[start]
  if (heading?.type !== 'heading') return report(file, 'Missing Skills heading')
  const section = tokens.slice(start + 1)
  const end = section.findIndex(
    token => token.type === 'heading' && token.depth <= heading.depth,
  )
  const entries = links(end < 0 ? section : section.slice(0, end), file)
  const indexed = new Set<string>()
  for (const { target, label } of entries) {
    if (
      !skills.includes(label)
      || target !== resolve('skills', label, 'SKILL.md')
    )
      report(file, `Unexpected skill entry "${label}"`)
    if (indexed.has(label)) report(file, `Duplicate skill entry "${label}"`)
    indexed.add(label)
  }
  for (const folder of skills)
    if (!indexed.has(folder)) report(file, `Missing skill entry "${folder}"`)
}

function checkCases(file: string) {
  const data: unknown = JSON.parse(read(file))
  if (!isRecord(data) || !Array.isArray(data.cases))
    throw new Error('Expected a cases array')
  const ids = new Set<string>()
  const coverage = new Map(skills.map(name => [name, new Set<boolean>()]))
  for (const item of data.cases) {
    if (!isRecord(item)) {
      report(file, 'Expected a case object')
      continue
    }
    const { id, skill, prompt, setup, expected, should_trigger } = item
    if (!nonempty(id) || ids.has(id))
      report(file, `Invalid or duplicate case ID "${id}"`)
    else ids.add(id)
    const triggers = typeof skill === 'string' ? coverage.get(skill) : undefined
    if (!triggers) report(file, `${id} references unknown skill "${skill}"`)
    else if (typeof should_trigger === 'boolean') triggers.add(should_trigger)
    if (
      !nonempty(prompt)
      || !nonempty(setup)
      || !nonempty(expected)
      || typeof should_trigger !== 'boolean'
    )
      report(file, `Invalid case "${id}"`)
  }
  for (const [folder, triggers] of coverage) {
    for (const trigger of [true, false])
      if (!triggers.has(trigger))
        report(
          file,
          `Missing case for ${folder} with should_trigger=${trigger}`,
        )
  }
  return data.cases.length
}

function checkFile<T>(file: string, check: (file: string) => T) {
  try {
    return check(file)
  } catch (error) {
    report(file, error instanceof Error ? error.message : String(error))
  }
}

if (!skills.length) report('skills', 'No skill directories found')
for (const folder of skills) {
  checkFile(join('skills', folder, 'SKILL.md'), file => {
    checkReferences(file, checkMetadata(folder, file))
  })
  checkFile(join('skills', folder, 'agents/openai.yaml'), file =>
    checkAdapter(folder, file),
  )
}
checkFile('README.md', checkIndex)
const caseCount = checkFile('evals/cases.json', checkCases)

if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else {
  console.log(
    `Checked ${skills.length} skills and ${caseCount} regression cases.`,
  )
}
