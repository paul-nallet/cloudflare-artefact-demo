import { Context, Effect, Layer } from 'effect'

import { sql, Sql } from './Database.ts'
import { CurrentUser } from '../domain/CurrentUser.ts'

export const versionStatement = (workspaceId: string) => {
  return sql('SELECT version FROM workspace_sync WHERE workspace_id=?', workspaceId)
}

const make = Effect.gen(function* () {
  const db = yield* Sql

  const state = Effect.fn('Sync.state')(function* () {
    const me = yield* CurrentUser
    const row = yield* db.first<{ version: number }>(versionStatement(me.workspaceId))
    return { version: row?.version ?? 0 }
  })

  return { state }
})

export class Sync extends Context.Service<Sync, Effect.Success<typeof make>>()('app/Sync') {
  static readonly layer = Layer.effect(Sync, make)
}
