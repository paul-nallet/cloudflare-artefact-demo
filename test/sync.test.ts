import assert from 'node:assert/strict'
import { describe, test } from 'node:test'

import { database } from './helpers/database.ts'
import { environment } from './helpers/http.ts'
import { memoryReadCache, withReadCache } from '../src/server/ReadCache.ts'

const cached = async () => {
  const e = await environment()
  let calls = 0
  const handler = withReadCache(
    request => {
      calls++
      return e.web.handler(request)
    },
    e.port,
    memoryReadCache(),
  )
  const request = (path: string, cookie: string, method = 'GET', body?: unknown) => {
    return handler(
      new Request('http://localhost/api' + path, {
        method,
        headers: {
          origin: 'http://localhost',
          ...(cookie ? { cookie } : {}),
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      }),
    )
  }
  return { ...e, request, calls: () => calls }
}
const version = async (response: Response) => ((await response.json()) as { version: number }).version

describe('synchronisation', () => {
  test('chaque table d’espace de travail incrémente la version sur insertion, modification et suppression', () => {
    const { sqlite } = database()
    const tables = sqlite
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
      .all()
      .map(row => String(row.name))
      .filter(name => {
        return sqlite
          .prepare(`PRAGMA table_info(${name})`)
          .all()
          .some(column => column.name === 'workspace_id' && !['workspace_sync', 'sessions'].includes(name))
      })
    const triggers = new Set(
      sqlite
        .prepare("SELECT name FROM sqlite_master WHERE type='trigger' AND name LIKE 'sync_%'")
        .all()
        .map(row => String(row.name)),
    )
    const missing = tables.flatMap(table => {
      return ['insert', 'update', 'delete'].map(event => `sync_${table}_${event}`).filter(name => !triggers.has(name))
    })
    assert.ok(tables.length >= 2)
    assert.deepEqual(missing, [], 'Ajouter les triggers de synchronisation dans une migration.')
    sqlite.close()
  })

  test('la version suit les écritures de l’espace et le cache sert les lectures jusqu’à la suivante', async () => {
    const e = await cached()
    try {
      const calls = e.calls()
      const direct = await e.request('/sync', e.admin)
      assert.equal(direct.headers.get('x-cache'), 'stamp')
      assert.equal(e.calls(), calls)
      const before = await version(direct)

      const first = await e.request('/team', e.admin)
      assert.equal(first.headers.get('x-cache'), 'miss')
      const second = await e.request('/team', e.admin)
      assert.equal(second.headers.get('x-cache'), 'hit')
      assert.deepEqual(await second.json(), await first.json())

      const invite = await e.request('/team/invitations', e.admin, 'POST', { email: 'n@example.test', role: 'member' })
      assert.equal(invite.status, 200)
      assert.ok((await version(await e.request('/sync', e.admin))) > before)
      const fresh = await e.request('/team', e.admin)
      assert.equal(fresh.headers.get('x-cache'), 'miss')
      assert.equal(((await fresh.json()) as { invitations: unknown[] }).invitations.length, 1)

      assert.equal((await e.request('/team', '')).status, 401)
      assert.equal((await e.request('/team', 'app_session=inconnue')).status, 401)
      e.sqlite.prepare('DELETE FROM sessions').run()
      assert.equal((await e.request('/team', e.admin)).status, 401)
    } finally {
      await e.dispose()
    }
  })

  test('le cache sépare les espaces d’une même session', async () => {
    const e = await cached()
    try {
      const atelier = await (await e.request('/team', e.admin)).json()
      assert.equal((await e.request('/workspaces', e.admin, 'POST', { name: 'Studio' })).status, 200)
      const studio = await e.request('/team', e.admin)
      assert.equal(studio.headers.get('x-cache'), 'miss')
      assert.deepEqual(await studio.json(), atelier)
    } finally {
      await e.dispose()
    }
  })

  test('le cache mémoire expire et reste borné', () => {
    let now = 0
    const cache = memoryReadCache({ capacity: 2, ttl: 1000, clock: () => now })
    const entry = (body: string) => ({ body, headers: [] })
    cache.set('a', entry('A'))
    cache.set('b', entry('B'))
    assert.equal(cache.get('a')?.body, 'A')
    cache.set('c', entry('C'))
    assert.equal(cache.get('b'), undefined)
    assert.equal(cache.get('a')?.body, 'A')
    now = 1001
    assert.equal(cache.get('c'), undefined)
  })
})
