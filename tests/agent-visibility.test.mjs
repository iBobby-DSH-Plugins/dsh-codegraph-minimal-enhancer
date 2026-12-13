import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply } from '../src/index.ts'

test('denies inherited exploration before MCP registration and filters the deferred catalog', async () => {
  const handlers = new Map()
  const routes = []
  const effects = []
  const restrictions = []
  const toolName = 'mcp__codegraph__codegraph_explore'
  const agent = {
    session: {},
    ctx: { tools: { restrict(filter) {
      restrictions.push(filter)
      return () => restrictions.splice(restrictions.indexOf(filter), 1)
    } } },
  }
  const ctx = {
    agents: { list: () => [] },
    workingDirectory: { get: () => '/project' },
    fs: { resolve: async path => path, listDir: async () => [], stat: async () => undefined },
    tools: { get: () => undefined, guard() {} },
    on: (key, handler) => handlers.set(key, handler),
    inject: (_, install) => install(ctx),
    effect: install => effects.push(install()),
    webServer: { register(route) { routes.push(route); return () => {} } },
  }
  apply(ctx, { watch: false, syncAfterRound: false, toolName, serverName: 'codegraph' })
  await handlers.get('agent/created')({ agent })
  assert.deepEqual(restrictions, [{ deny: [toolName] }])
  const input = { sections: ['mcp:codegraph', 'mcp:codegraph:tools', 'mcp:other'].map(name => ({ name, text: name })) }
  const prompt = await handlers.get('system-prompt/assemble')(input, { agent }, async () => input)
  assert.deepEqual(prompt.sections.map(s => s.name), ['mcp:other'])
  assert.equal(input.sections.length, 3)
  assert.equal(routes.length, 2)
  for (const route of routes) {
    assert.equal(route.auth, 'required')
    let status
    await route.handler({}, { writeHead(code) { status = code }, end() {} }, { principal: { kind: 'device' } })
    assert.equal(status, 403)
  }
  for (const dispose of effects.reverse()) await dispose()
  assert.deepEqual(restrictions, [])
})
