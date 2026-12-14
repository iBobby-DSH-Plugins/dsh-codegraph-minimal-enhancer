import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply } from '../src/index.ts'

const toolName = 'mcp__codegraph__codegraph_explore'
const replacement = 'The earlier instructions supplied by MCP server "codegraph" no longer apply.'
const listing = '## MCP resource servers\n\nUse list_mcp_resources, list_mcp_resource_templates, or read_mcp_resource with one of these names as the server argument: ["chrome_devtools","codegraph","rea"].'

/** An assembly as the MCP client, its tool loader, and the resource runtime leave it. */
const assembly = () => ({
  sections: [
    { name: 'harness', order: -1000, text: 'identity' },
    { name: 'mcp:codegraph', order: 3100, text: '### MCP server: codegraph', interpolate: false, replacement },
    { name: 'mcp:codegraph:tools', order: 3100, text: '### On-demand tools from MCP server codegraph' },
    { name: 'mcp-resource-servers', order: 3100, text: listing },
    { name: 'mcp:other', order: 3100, text: '### MCP server: other' },
  ],
  contexts: [{ name: 'working-directory:current', text: 'cwd' }],
  variables: { provider: 'p' },
})

const unindexed = {
  resolve: async path => path,
  listDir: async () => [],
  stat: async () => undefined,
}

/** A project whose root holds a data directory with the database inside. */
const indexed = {
  resolve: async path => path,
  listDir: async () => [{ name: '.codegraph', type: 'directory', target: '/project/.codegraph' }],
  stat: async target => target === '/project/.codegraph' ? { type: 'directory' } : target === '/project/.codegraph/codegraph.db' ? { type: 'file' } : undefined,
}

/**
 * One plugin activation over a stub Host: event handlers by name, the registered
 * routes, the effects to dispose, and the tool restrictions applied so far.
 */
function harness(fs) {
  const handlers = new Map()
  const routes = []
  const effects = []
  const restrictions = []
  const ctx = {
    agents: { list: () => [] },
    workingDirectory: { get: () => '/project' },
    fs,
    tools: { get: () => undefined, guard() {} },
    on: (key, handler) => handlers.set(key, handler),
    inject: (_, install) => install(ctx),
    effect: install => effects.push(install()),
    webServer: { register(route) { routes.push(route); return () => {} } },
  }
  apply(ctx, { watch: false, syncAfterRound: false, toolName, serverName: 'codegraph' })
  const agent = () => ({
    session: {},
    ctx: { tools: { restrict(filter) {
      restrictions.push(filter)
      return () => restrictions.splice(restrictions.indexOf(filter), 1)
    } } },
  })
  const assemble = (context, input = assembly()) => handlers.get('system-prompt/assemble')(input, context, async () => input)
  const dispose = async () => { for (const effect of effects.reverse()) await effect() }
  return { handlers, routes, restrictions, agent, assemble, dispose }
}

/** The assertions every assembly owes: the server's prompt is gone, nothing else changed. */
function assertServerAbsent(prompt, input) {
  const byName = name => prompt.sections.find(section => section.name === name)
  assert.deepEqual(byName('mcp:codegraph'), { name: 'mcp:codegraph', order: 3100, text: '', interpolate: false, replacement }, 'the instructions are blanked with their withdrawal notice kept')
  assert.equal(byName('mcp:codegraph:tools').text, '', 'the on-demand catalog is blanked too')
  assert.equal(byName('mcp-resource-servers').text, listing.replace('"codegraph",', ''), 'the server leaves the resource-server listing')
  assert.equal(byName('harness'), input.sections[0], 'other sections keep their identity')
  assert.equal(byName('mcp:other'), input.sections[4])
  assert.deepEqual(prompt.contexts, input.contexts, 'contexts stay untouched')
  assert.deepEqual(prompt.variables, { provider: 'p' }, 'variables stay untouched')
  assert.equal(input.sections[1].text, '### MCP server: codegraph', 'the incoming assembly is not mutated')
  assert.equal(input.sections[3].text, listing)
}

test('denies inherited exploration before MCP registration', async () => {
  const h = harness(unindexed)
  const agent = h.agent()
  await h.handlers.get('agent/created')({ agent })
  assert.deepEqual(h.restrictions, [{ deny: [toolName] }])
  for (const route of h.routes) {
    assert.equal(route.auth, 'required')
    let status
    await route.handler({}, { writeHead(code) { status = code }, end() {} }, { principal: { kind: 'device' } })
    assert.equal(status, 403)
  }
  assert.equal(h.routes.length, 2)
  await h.dispose()
  assert.deepEqual(h.restrictions, [])
})

test('blanks the server sections for an unindexed project, whose tool is hidden', async () => {
  const h = harness(unindexed)
  const agent = h.agent()
  const input = assembly()
  await h.handlers.get('agent/created')({ agent })
  assertServerAbsent(await h.assemble({ agent }, input), input)
  await h.dispose()
})

test('blanks the server sections for an indexed project as well, whose tool stays', async () => {
  const h = harness(indexed)
  const agent = h.agent()
  const input = assembly()
  await h.handlers.get('agent/created')({ agent })
  assert.deepEqual(h.restrictions, [], 'the tool is not hidden')
  assertServerAbsent(await h.assemble({ agent }, input), input)
  await h.dispose()
})

test('blanks the server sections before any scan and without an agent', async () => {
  const h = harness(indexed)
  const scanned = assembly()
  const bare = assembly()
  assertServerAbsent(await h.assemble({ agent: h.agent() }, scanned), scanned)
  assertServerAbsent(await h.assemble({}, bare), bare)
  await h.dispose()
})

test('returns the same presentation when nothing names the server', async () => {
  const h = harness(unindexed)
  const input = {
    sections: [{ name: 'harness', text: 'identity' }, { name: 'mcp:other', text: '### MCP server: other' }],
    contexts: [],
    variables: {},
  }
  assert.equal(await h.assemble({}, input), input)
  await h.dispose()
})
