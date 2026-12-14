import { Context, Effect, Schema } from 'effect'

import type { Me } from './accounts.ts'

export class CurrentUser extends Context.Service<CurrentUser, Me>()('app/CurrentUser') {}

export class AdminOnly extends Schema.TaggedError<AdminOnly>()('AdminOnly', {}) {}

export const admin = Effect.gen(function* () {
  const me = yield* CurrentUser
  if (me.role !== 'admin') return yield* new AdminOnly()
  return me
})
