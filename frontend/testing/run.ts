import { Effect, type Scope } from 'effect'

export const me = {
  id: 'u1',
  name: 'Camille Martin',
  email: 'camille@example.test',
  role: 'admin',
  workspaceId: 'w1',
  workspaceName: 'Atelier',
} as const

export const scenario = (body: () => Generator<Effect.Effect<unknown, unknown, Scope.Scope>, void>) => {
  return () => Effect.runPromise(Effect.scoped(Effect.gen(body)))
}
