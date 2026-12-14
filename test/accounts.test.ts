import assert from 'node:assert/strict'
import { describe, test } from 'node:test'

import { cookieOf, environment, PASSWORD } from './helpers/http.ts'

type Json = Record<string, unknown>
const json = async (response: Response) => (await response.json()) as Json

describe('comptes et espaces de travail', () => {
  test('santé, routes inconnues, session et contrôle d’origine', async () => {
    const e = await environment()
    try {
      const health = await e.request('/health')
      assert.equal(health.headers.get('cache-control'), 'no-store')
      assert.deepEqual(await health.json(), { application: 'app', status: 'ready' })
      assert.equal((await e.request('/absent')).status, 404)
      assert.equal((await e.request('/team')).status, 401)
      const cross = await e.request('/workspaces', e.admin, 'POST', { name: 'X' }, 'https://autre.example')
      assert.equal(cross.status, 403)
      const status = await json(await e.request('/auth/status', e.admin))
      assert.equal(status.setupRequired, false)
      assert.deepEqual(status.me, {
        id: (status.me as Json).id,
        name: 'Camille',
        email: 'admin@example.test',
        role: 'admin',
        workspaceId: (status.me as Json).workspaceId,
        workspaceName: 'Atelier',
      })
      const again = await e.request('/auth/setup', '', 'POST', {
        name: 'Autre',
        workspaceName: 'Autre',
        email: 'autre@example.test',
        password: PASSWORD,
      })
      assert.equal(again.status, 403)
      const wrong = await e.request('/auth/login', '', 'POST', { email: 'admin@example.test', password: 'faux' })
      assert.equal(wrong.status, 401)
      const login = await e.request('/auth/login', '', 'POST', { email: 'ADMIN@example.test', password: PASSWORD })
      assert.equal(login.status, 200)
      const session = cookieOf(login)
      assert.equal((await e.request('/auth/logout', session, 'POST')).status, 200)
      assert.equal((await e.request('/team', session)).status, 401)
    } finally {
      await e.dispose()
    }
  })

  test('invitation d’un nouveau compte, rôles et désactivation dans l’espace', async () => {
    const e = await environment()
    try {
      const invited = await json(
        await e.request('/team/invitations', e.admin, 'POST', { email: 'Nina@Example.test', role: 'member' }),
      )
      const token = String(invited.token)
      assert.deepEqual(await json(await e.request('/auth/invitations/' + token)), {
        email: 'nina@example.test',
        role: 'member',
        workspaceName: 'Atelier',
        existingAccount: false,
      })
      const accepted = await e.request('/auth/invitations/' + token, '', 'POST', { name: 'Nina', password: PASSWORD })
      assert.equal(accepted.status, 200)
      const nina = cookieOf(accepted)
      const me = await json(accepted)
      assert.equal(me.role, 'member')
      assert.equal((await e.request('/auth/invitations/' + token)).status, 404)
      assert.equal((await e.request('/team', nina)).status, 403)
      assert.equal(
        (await e.request('/team/invitations', e.admin, 'POST', { email: 'nina@example.test', role: 'member' })).status,
        409,
      )
      const team = await json(await e.request('/team', e.admin))
      assert.deepEqual(
        (team.members as Json[]).map(member => member.name),
        ['Camille', 'Nina'],
      )
      const adminId = String((team.members as Json[])[0]?.id)
      const self = await e.request('/team/members/' + adminId, e.admin, 'PATCH', { role: 'member', disabled: false })
      assert.equal(self.status, 403)
      const disabled = await e.request('/team/members/' + String(me.id), e.admin, 'PATCH', {
        role: 'member',
        disabled: true,
      })
      assert.equal(disabled.status, 200)
      assert.equal((await e.request('/workspaces', nina)).status, 401)
      const relogin = await e.request('/auth/login', '', 'POST', { email: 'nina@example.test', password: PASSWORD })
      assert.equal(relogin.status, 401)
    } finally {
      await e.dispose()
    }
  })

  test('création, changement et isolation des espaces de travail', async () => {
    const e = await environment()
    try {
      const created = await e.request('/workspaces', e.admin, 'POST', { name: 'Studio' })
      assert.equal(created.status, 200)
      const studio = await json(created)
      assert.equal(studio.workspaceName, 'Studio')
      assert.equal(studio.role, 'admin')
      assert.equal(((await json(await e.request('/auth/status', e.admin))).me as Json).workspaceName, 'Studio')
      const list = (await (await e.request('/workspaces', e.admin)).json()) as Json[]
      assert.deepEqual(
        list.map(workspace => workspace.name),
        ['Atelier', 'Studio'],
      )

      const invited = await json(
        await e.request('/team/invitations', e.admin, 'POST', { email: 'lea@example.test', role: 'admin' }),
      )
      const lea = cookieOf(
        await e.request('/auth/invitations/' + String(invited.token), '', 'POST', { name: 'Léa', password: PASSWORD }),
      )
      const atelier = list.find(workspace => workspace.name === 'Atelier')
      assert.equal((await e.request('/workspaces/' + String(atelier?.id) + '/switch', lea, 'POST')).status, 404)
      const leaTeam = await json(await e.request('/team', lea))
      assert.deepEqual(
        (leaTeam.members as Json[]).map(member => member.name),
        ['Camille', 'Léa'],
      )

      assert.equal((await e.request('/workspaces/' + String(atelier?.id) + '/switch', e.admin, 'POST')).status, 200)
      const atelierTeam = await json(await e.request('/team', e.admin))
      assert.deepEqual(
        (atelierTeam.members as Json[]).map(member => member.name),
        ['Camille'],
      )
      assert.equal((await e.request('/workspaces/current', e.admin, 'PATCH', { name: 'Atelier 2' })).status, 200)
      assert.equal(((await json(await e.request('/auth/status', e.admin))).me as Json).workspaceName, 'Atelier 2')
    } finally {
      await e.dispose()
    }
  })

  test('un compte existant rejoint un autre espace avec son mot de passe', async () => {
    const e = await environment()
    try {
      const first = await json(
        await e.request('/team/invitations', e.admin, 'POST', { email: 'lea@example.test', role: 'member' }),
      )
      const lea = cookieOf(
        await e.request('/auth/invitations/' + String(first.token), '', 'POST', { name: 'Léa', password: PASSWORD }),
      )
      await e.request('/workspaces', lea, 'POST', { name: 'Chez Léa' })
      const second = await json(
        await e.request('/team/invitations', lea, 'POST', { email: 'admin@example.test', role: 'member' }),
      )
      const token = String(second.token)
      assert.equal((await json(await e.request('/auth/invitations/' + token))).existingAccount, true)
      const refused = await e.request('/auth/invitations/' + token, '', 'POST', { name: 'Camille', password: PASSWORD })
      assert.equal(refused.status, 409)
      const wrong = await e.request('/auth/invitations/' + token + '/join', '', 'POST', { password: 'faux' })
      assert.equal(wrong.status, 401)
      const joined = await e.request('/auth/invitations/' + token + '/join', '', 'POST', { password: PASSWORD })
      assert.equal(joined.status, 200)
      assert.equal((await json(joined)).workspaceName, 'Chez Léa')
      const list = (await (await e.request('/workspaces', cookieOf(joined))).json()) as Json[]
      assert.deepEqual(
        list.map(workspace => workspace.name),
        ['Atelier', 'Chez Léa'],
      )
    } finally {
      await e.dispose()
    }
  })

  test('un espace garde au moins un administrateur actif', async () => {
    const e = await environment()
    try {
      const adminId = String(((await json(await e.request('/auth/status', e.admin))).me as Json).id)
      const workspaceId = String(((await json(await e.request('/auth/status', e.admin))).me as Json).workspaceId)
      assert.throws(() => {
        e.sqlite
          .prepare('UPDATE memberships SET role=? WHERE user_id=? AND workspace_id=?')
          .run('member', adminId, workspaceId)
      }, /last_admin/)
    } finally {
      await e.dispose()
    }
  })

  test('limite les tentatives de connexion par email', async () => {
    const e = await environment()
    try {
      const attempt = () => e.request('/auth/login', '', 'POST', { email: 'admin@example.test', password: 'faux' })
      for (let index = 0; index < 5; index++) assert.equal((await attempt()).status, 401)
      assert.equal((await attempt()).status, 429)
    } finally {
      await e.dispose()
    }
  })
})
