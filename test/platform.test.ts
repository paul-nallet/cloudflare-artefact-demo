import test from 'node:test'
import assert from 'node:assert/strict'
import { Layer } from 'effect'

import { Ids } from '../src/services/Ids.ts'
import { Dates } from '../src/services/Dates.ts'
import { environment } from './helpers/http.ts'

test('identifiants et heure injectés par Ids.sequence et Dates.fixed', async () => {
  const e = await environment(Layer.mergeAll(Ids.sequence('test'), Dates.fixed('2026-03-01T23:30:00.000Z')))
  try {
    const row = e.sqlite.prepare('SELECT id, created_at FROM workspaces').get() as { id: string; created_at: string }
    assert.match(row.id, /^test-\d+$/)
    assert.equal(row.created_at, '2026-03-01T23:30:00.000Z')
  } finally {
    await e.dispose()
  }
})
