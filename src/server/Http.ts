import { Effect, Layer } from 'effect'
import { HttpApiBuilder } from 'effect/http-api'
import { HttpRouter, HttpServer, HttpServerResponse } from 'effect/http'

import { Api } from '../api/Api.ts'
import { SyncLive } from './SyncHttp.ts'
import { Ids } from '../services/Ids.ts'
import { Sync } from '../services/Sync.ts'
import { Dates } from '../services/Dates.ts'
import { Accounts } from '../services/Accounts.ts'
import { schemaErrorsAsBadRequest } from './errors.ts'
import { memoryReadCache, withReadCache } from './ReadCache.ts'
import { Database, d1Database, Sql, type DatabasePort } from '../services/Database.ts'
import { AuthLive, AuthorizationLive, SameOriginLive, TeamLive, WorkspacesLive } from './AccountsHttp.ts'

export { SESSION_COOKIE } from './AccountsHttp.ts'

export const APPLICATION = 'app'

const SystemLive = HttpApiBuilder.group(Api, 'system', handlers => {
  return handlers.handle('health', () => Effect.succeed({ application: APPLICATION, status: 'ready' as const }))
})

export const PlatformLive = Layer.mergeAll(Ids.layer, Dates.layer)

export const createApiHandler = (
  db: DatabasePort,
  adminEmail = '',
  platform: Layer.Layer<Ids | Dates> = PlatformLive,
) => {
  const sql = Sql.layer.pipe(Layer.provide(Layer.succeed(Database, db)))
  const services = Layer.mergeAll(Accounts.layer(adminEmail), Sync.layer).pipe(Layer.provide([sql, platform]))
  const api = HttpApiBuilder.layer(Api).pipe(
    Layer.provide([SystemLive, AuthLive, WorkspacesLive, TeamLive, SyncLive]),
    Layer.provide([AuthorizationLive, SameOriginLive]),
    Layer.provide(services),
  )
  const unknown = HttpRouter.add(
    '*',
    '/api/*',
    HttpServerResponse.jsonUnsafe({ error: 'Route inconnue.' }, { status: 404 }),
  )
  const noStore = HttpRouter.middleware(
    effect => Effect.map(schemaErrorsAsBadRequest(effect), HttpServerResponse.setHeader('Cache-Control', 'no-store')),
    { global: true },
  )
  return HttpRouter.toWebHandler(Layer.mergeAll(api, unknown, noStore).pipe(Layer.provide(HttpServer.layerServices)), {
    disableLogger: true,
  })
}
const handlers = new WeakMap<Env, (request: Request) => Promise<Response>>()
export const apiHandler = (request: Request, env: Env) => {
  let handler = handlers.get(env)
  if (!handler) {
    const db = d1Database(env.DB)
    handler = withReadCache(createApiHandler(db, env.ADMIN_EMAIL).handler, db, memoryReadCache())
    handlers.set(env, handler)
  }
  return handler(request)
}
