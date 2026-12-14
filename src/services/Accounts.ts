import { Hex } from 'effect/encoding'
import { Digest, Kdf } from 'effect/crypto'
import { Context, Effect, Layer, Schema } from 'effect'

import { Ids } from './Ids.ts'
import { Dates } from './Dates.ts'
import { onViolation, sql, Sql } from './Database.ts'
import { admin, CurrentUser } from '../domain/CurrentUser.ts'
import {
  AccountExists,
  AlreadyMember,
  InvalidCredentials,
  INVITATION_DAYS,
  InvitationUnavailable,
  LastAdmin,
  LOGIN_WINDOW,
  MAX_EMAIL_ATTEMPTS,
  MAX_IP_ATTEMPTS,
  type Me,
  Member,
  MemberNotFound,
  Invitation,
  Role,
  SelfDemotion,
  SESSION_DAYS,
  SetupLocked,
  TooManyAttempts,
  WorkspaceNotFound,
  WorkspaceSummary,
} from '../domain/accounts.ts'

const DAY = 86400000
const encoder = new TextEncoder()
const PASSWORD_KDF = Kdf.pbkdf2({ hash: Digest.sha256, iterations: 100000 })
const equalHash = (a: string, b: string) => {
  let diff = a.length ^ b.length
  for (let index = 0; index < Math.max(a.length, b.length); index++)
    diff |= (a.charCodeAt(index) || 0) ^ (b.charCodeAt(index) || 0)
  return diff === 0
}
const UserRow = Schema.Struct({
  id: Schema.String,
  email: Schema.String,
  name: Schema.String,
  password_hash: Schema.String,
  salt: Schema.String,
})
type UserRow = typeof UserRow.Type
const InviteRow = Schema.Struct({
  id: Schema.String,
  workspace_id: Schema.String,
  workspaceName: Schema.String,
  email: Schema.String,
  role: Role,
  expires_at: Schema.String,
})
type InviteRow = typeof InviteRow.Type
const SessionRow = Schema.Struct({ user_id: Schema.String, workspace_id: Schema.String })
type SessionRow = typeof SessionRow.Type

const useInvitation = (row: InviteRow, userId: string, current: string) => {
  return [
    sql(
      `INSERT INTO memberships(workspace_id,user_id,role,created_at)
      SELECT workspace_id,?,role,? FROM invitations WHERE id=? AND used_at IS NULL AND expires_at>?`,
      userId,
      current,
      row.id,
      current,
    ),
    sql('UPDATE invitations SET used_at=? WHERE id=? AND used_at IS NULL', current, row.id),
  ]
}

const make = (adminEmail: string) => {
  return Effect.gen(function* () {
    const db = yield* Sql
    const ids = yield* Ids
    const dates = yield* Dates
    const digest = yield* Digest.Digest
    const kdf = yield* Kdf.Kdf

    const hashToken = (token: string) => digest.digestHex(Digest.sha256, encoder.encode(token))
    const passwordHash = (password: string, salt: string) => {
      return kdf
        .derive(PASSWORD_KDF, encoder.encode(password), { salt: encoder.encode(salt), length: 32 })
        .pipe(Effect.map(Hex.encode), Effect.orDie)
    }
    const checkPassword = Effect.fn('Accounts.checkPassword')(function* (user: UserRow | null, password: string) {
      const submitted = yield* passwordHash(password.length > 200 ? 'invalid' : password, user?.salt ?? 'absent')
      return user !== null && equalHash(submitted, user.password_hash)
    })
    const sessionStatement = Effect.fn('Accounts.sessionStatement')(function* (
      userId: string,
      workspaceId: string,
      token: string,
    ) {
      return sql(
        'INSERT INTO sessions(hash,user_id,workspace_id,expires_at) VALUES(?,?,?,?)',
        yield* hashToken(token),
        userId,
        workspaceId,
        yield* dates.later(SESSION_DAYS * DAY),
      )
    })

    const getMe = (userId: string, workspaceId: string) => {
      return db.first<Me>(
        sql(
          `SELECT u.id,u.name,u.email,m.role,w.id AS workspaceId,w.name AS workspaceName FROM users u
          JOIN memberships m ON m.user_id=u.id JOIN workspaces w ON w.id=m.workspace_id
          WHERE u.id=? AND w.id=? AND m.disabled=0`,
          userId,
          workspaceId,
        ),
      )
    }
    const signedIn = Effect.fn('Accounts.signedIn')(function* (userId: string, workspaceId: string, token: string) {
      const me = yield* getMe(userId, workspaceId)
      if (!me) return yield* Effect.die(new Error('Compte introuvable après connexion.'))
      return { token, me }
    })
    const invitation = Effect.fn('Accounts.invitation')(function* (token: string) {
      const row = yield* db.first<InviteRow>(
        sql(
          `SELECT i.id,i.workspace_id,w.name AS workspaceName,i.email,i.role,i.expires_at FROM invitations i
          JOIN workspaces w ON w.id=i.workspace_id WHERE i.hash=? AND i.used_at IS NULL AND i.expires_at>?`,
          yield* hashToken(token),
          yield* dates.now,
        ),
      )
      if (!row) return yield* new InvitationUnavailable()
      return row
    })
    const userByEmail = (email: string) => db.first<UserRow>(sql('SELECT * FROM users WHERE email=?', email))
    const sessionOf = Effect.fn('Accounts.sessionOf')(function* (token: string) {
      if (!token) return null
      return yield* db.first<SessionRow>(
        sql(
          'SELECT user_id,workspace_id FROM sessions WHERE hash=? AND expires_at>?',
          yield* hashToken(token),
          yield* dates.now,
        ),
      )
    })

    const session = Effect.fn('Accounts.session')(function* (token: string) {
      const row = yield* sessionOf(token)
      return row ? yield* getMe(row.user_id, row.workspace_id) : null
    })

    const status = Effect.fn('Accounts.status')(function* (local: boolean) {
      const row = yield* db.first<{ count: number }>(sql('SELECT COUNT(*) AS count FROM workspaces'))
      return { setupRequired: !row?.count, setupAllowed: local || !!adminEmail }
    })

    const setup = Effect.fn('Accounts.setup')(function* (
      input: { name: string; workspaceName: string; email: string; password: string },
      local: boolean,
    ) {
      const email = input.email.toLowerCase()
      if (!local && (!adminEmail || email !== adminEmail.trim().toLowerCase())) return yield* new SetupLocked()
      const existing = yield* db.first<{ count: number }>(sql('SELECT COUNT(*) AS count FROM workspaces'))
      if (existing?.count) return yield* new SetupLocked()
      const uid = ids.uuid(),
        wid = ids.uuid(),
        salt = ids.uuid(),
        token = ids.token(),
        current = yield* dates.now
      yield* db.batch([
        sql('INSERT INTO workspaces(id,name,created_at) VALUES(?,?,?)', wid, input.workspaceName, current),
        sql(
          'INSERT INTO users(id,email,name,password_hash,salt,created_at) VALUES(?,?,?,?,?,?)',
          uid,
          email,
          input.name,
          yield* passwordHash(input.password, salt),
          salt,
          current,
        ),
        sql(
          'INSERT INTO memberships(workspace_id,user_id,role,created_at) VALUES(?,?,?,?)',
          wid,
          uid,
          'admin',
          current,
        ),
        yield* sessionStatement(uid, wid, token),
      ])
      return yield* signedIn(uid, wid, token)
    })

    const login = Effect.fn('Accounts.login')(function* (emailValue: string, password: string, ip: string) {
      const email = emailValue.toLowerCase(),
        current = yield* dates.now,
        until = yield* dates.later(LOGIN_WINDOW)
      const keys = [yield* hashToken('email:' + email), yield* hashToken('ip:' + ip)] as const
      yield* db.batch(
        keys.map(key => {
          return sql(
            'INSERT INTO login_attempts(key,attempts,until_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN until_at<=? THEN 1 ELSE attempts+1 END,until_at=CASE WHEN until_at<=? THEN excluded.until_at ELSE until_at END',
            key,
            until,
            current,
            current,
          )
        }),
      )
      const [byEmail, byIp] = yield* Effect.all(
        keys.map(key => db.first<{ attempts: number }>(sql('SELECT attempts FROM login_attempts WHERE key=?', key))),
      )
      if ((byEmail?.attempts ?? 0) > MAX_EMAIL_ATTEMPTS || (byIp?.attempts ?? 0) > MAX_IP_ATTEMPTS)
        return yield* new TooManyAttempts()
      const user = yield* userByEmail(email)
      if (!user || !(yield* checkPassword(user, password))) return yield* new InvalidCredentials()
      const workspace = yield* db.first<{ workspace_id: string }>(
        sql('SELECT workspace_id FROM memberships WHERE user_id=? AND disabled=0 ORDER BY created_at LIMIT 1', user.id),
      )
      if (!workspace) return yield* new InvalidCredentials()
      const token = ids.token()
      yield* db.batch([
        sql('DELETE FROM login_attempts WHERE key=?', keys[0]),
        yield* sessionStatement(user.id, workspace.workspace_id, token),
        sql('DELETE FROM sessions WHERE expires_at<=?', current),
      ])
      return yield* signedIn(user.id, workspace.workspace_id, token)
    })

    const logout = Effect.fn('Accounts.logout')(function* (token: string) {
      yield* db.batch([sql('DELETE FROM sessions WHERE hash=?', yield* hashToken(token))])
      return { ok: true }
    })

    const team = Effect.fn('Accounts.team')(function* () {
      const me = yield* admin
      const [members, invitations] = yield* Effect.all([
        db.all<typeof Member.Type>(
          sql(
            `SELECT u.id,u.name,u.email,m.role,m.disabled FROM memberships m JOIN users u ON u.id=m.user_id
            WHERE m.workspace_id=? ORDER BY u.name`,
            me.workspaceId,
          ),
        ),
        db.all<typeof Invitation.Type>(
          sql(
            'SELECT id,email,role,expires_at FROM invitations WHERE workspace_id=? AND used_at IS NULL AND expires_at>? ORDER BY email',
            me.workspaceId,
            yield* dates.now,
          ),
        ),
      ])
      return { members, invitations }
    })

    const invite = Effect.fn('Accounts.invite')(function* (input: { email: string; role: Role }) {
      const me = yield* admin
      const email = input.email.toLowerCase()
      const member = yield* db.first(
        sql(
          'SELECT 1 FROM memberships m JOIN users u ON u.id=m.user_id WHERE m.workspace_id=? AND u.email=?',
          me.workspaceId,
          email,
        ),
      )
      if (member) return yield* new AlreadyMember()
      const token = ids.token(),
        current = yield* dates.now
      yield* db.batch([
        sql(
          'UPDATE invitations SET used_at=? WHERE email=? AND workspace_id=? AND used_at IS NULL',
          current,
          email,
          me.workspaceId,
        ),
        sql(
          'INSERT INTO invitations(id,workspace_id,email,role,hash,expires_at) VALUES(?,?,?,?,?,?)',
          ids.uuid(),
          me.workspaceId,
          email,
          input.role,
          yield* hashToken(token),
          yield* dates.later(INVITATION_DAYS * DAY),
        ),
      ])
      return { token }
    })

    const preview = Effect.fn('Accounts.preview')(function* (token: string) {
      const row = yield* invitation(token)
      const existing = yield* userByEmail(row.email)
      return { email: row.email, role: row.role, workspaceName: row.workspaceName, existingAccount: existing !== null }
    })

    const accept = Effect.fn('Accounts.accept')(function* (token: string, input: { name: string; password: string }) {
      const row = yield* invitation(token)
      if (yield* userByEmail(row.email)) return yield* new AccountExists()
      const uid = ids.uuid(),
        salt = ids.uuid(),
        sessionToken = ids.token(),
        current = yield* dates.now
      yield* db.batch([
        sql(
          'INSERT INTO users(id,email,name,password_hash,salt,created_at) VALUES(?,?,?,?,?,?)',
          uid,
          row.email,
          input.name,
          yield* passwordHash(input.password, salt),
          salt,
          current,
        ),
        ...useInvitation(row, uid, current),
        yield* sessionStatement(uid, row.workspace_id, sessionToken),
      ])
      return yield* signedIn(uid, row.workspace_id, sessionToken)
    })

    const join = Effect.fn('Accounts.join')(function* (token: string, input: { password: string }) {
      const row = yield* invitation(token)
      const user = yield* userByEmail(row.email)
      if (!user || !(yield* checkPassword(user, input.password))) return yield* new InvalidCredentials()
      const sessionToken = ids.token(),
        current = yield* dates.now
      yield* db
        .batch([
          ...useInvitation(row, user.id, current),
          yield* sessionStatement(user.id, row.workspace_id, sessionToken),
        ])
        .pipe(onViolation('UNIQUE constraint failed: memberships', () => new AlreadyMember()))
      return yield* signedIn(user.id, row.workspace_id, sessionToken)
    })

    const revoke = Effect.fn('Accounts.revoke')(function* (id: string) {
      const me = yield* admin
      yield* db.batch([
        sql('UPDATE invitations SET used_at=? WHERE id=? AND workspace_id=?', yield* dates.now, id, me.workspaceId),
      ])
      return { ok: true }
    })

    const member = Effect.fn('Accounts.member')(function* (id: string, input: { role: Role; disabled: boolean }) {
      const me = yield* admin
      if (id === me.id && (input.disabled || input.role !== 'admin')) return yield* new SelfDemotion()
      if (!(yield* db.first(sql('SELECT 1 FROM memberships WHERE user_id=? AND workspace_id=?', id, me.workspaceId))))
        return yield* new MemberNotFound()
      yield* db
        .batch([
          sql(
            'UPDATE memberships SET role=?,disabled=? WHERE user_id=? AND workspace_id=?',
            input.role,
            Number(input.disabled),
            id,
            me.workspaceId,
          ),
          sql('DELETE FROM sessions WHERE user_id=? AND workspace_id=?', id, me.workspaceId),
        ])
        .pipe(onViolation('last_admin', () => new LastAdmin()))
      return { ok: true }
    })

    const workspaces = Effect.fn('Accounts.workspaces')(function* () {
      const me = yield* CurrentUser
      return yield* db.all<typeof WorkspaceSummary.Type>(
        sql(
          `SELECT w.id,w.name,m.role FROM memberships m JOIN workspaces w ON w.id=m.workspace_id
          WHERE m.user_id=? AND m.disabled=0 ORDER BY w.name`,
          me.id,
        ),
      )
    })

    const moveSession = Effect.fn('Accounts.moveSession')(function* (token: string, workspaceId: string) {
      const me = yield* CurrentUser
      return sql(
        'UPDATE sessions SET workspace_id=? WHERE hash=? AND user_id=?',
        workspaceId,
        yield* hashToken(token),
        me.id,
      )
    })

    const createWorkspace = Effect.fn('Accounts.createWorkspace')(function* (token: string, input: { name: string }) {
      const me = yield* CurrentUser
      const wid = ids.uuid(),
        current = yield* dates.now
      yield* db.batch([
        sql('INSERT INTO workspaces(id,name,created_at) VALUES(?,?,?)', wid, input.name, current),
        sql(
          'INSERT INTO memberships(workspace_id,user_id,role,created_at) VALUES(?,?,?,?)',
          wid,
          me.id,
          'admin',
          current,
        ),
        yield* moveSession(token, wid),
      ])
      return (yield* signedIn(me.id, wid, token)).me
    })

    const switchWorkspace = Effect.fn('Accounts.switchWorkspace')(function* (token: string, workspaceId: string) {
      const me = yield* CurrentUser
      const target = yield* getMe(me.id, workspaceId)
      if (!target) return yield* new WorkspaceNotFound()
      yield* db.batch([yield* moveSession(token, workspaceId)])
      return target
    })

    const renameWorkspace = Effect.fn('Accounts.renameWorkspace')(function* (input: { name: string }) {
      const me = yield* admin
      yield* db.batch([sql('UPDATE workspaces SET name=? WHERE id=?', input.name, me.workspaceId)])
      return { ok: true }
    })

    return {
      session,
      status,
      setup,
      login,
      logout,
      team,
      invite,
      preview,
      accept,
      join,
      revoke,
      member,
      workspaces,
      createWorkspace,
      switchWorkspace,
      renameWorkspace,
    }
  })
}

export class Accounts extends Context.Service<Accounts, Effect.Success<ReturnType<typeof make>>>()('app/Accounts') {
  static readonly layer = (adminEmail: string) => {
    return Layer.effect(Accounts, make(adminEmail)).pipe(Layer.provide([Digest.layerWebCrypto, Kdf.layerWebCrypto]))
  }
}
