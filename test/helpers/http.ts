import type { Layer } from 'effect'
import assert from 'node:assert/strict'

import { database } from './database.ts'
import type { Ids } from '../../src/services/Ids.ts'
import type { Dates } from '../../src/services/Dates.ts'
import { createApiHandler, PlatformLive } from '../../src/server/Http.ts'

export const PASSWORD = 'Validation-seulement-2026'

export const cookieOf = (response: Response) => response.headers.get('set-cookie')?.split(';')[0] ?? ''

export const environment = async (platform: Layer.Layer<Ids | Dates> = PlatformLive) => {
  const { port, sqlite } = database()
  const web = createApiHandler(port, '', platform)
  const request = (path: string, cookie = '', method = 'GET', body?: unknown, origin = 'http://localhost') => {
    return web.handler(
      new Request('http://localhost/api' + path, {
        method,
        headers: {
          origin,
          ...(cookie ? { cookie } : {}),
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      }),
    )
  }
  const setup = await request('/auth/setup', '', 'POST', {
    name: 'Camille',
    workspaceName: 'Atelier',
    email: 'admin@example.test',
    password: PASSWORD,
  })
  assert.equal(setup.status, 200, await setup.clone().text())
  return {
    port,
    request,
    sqlite,
    web,
    admin: cookieOf(setup),
    dispose: async () => {
      await web.dispose()
      sqlite.close()
    },
  }
}
