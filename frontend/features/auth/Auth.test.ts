import { describe, test } from 'node:test'

import { Locator, Story } from 'effect/ui/testing'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'

import { AuthLogin } from '../../api/auth.ts'
import { SignedIn } from '../../effect/browser.ts'
import { me, scenario } from '../../testing/run.ts'
import { AuthMessage, AuthNoDeps } from './Auth.ts'

const login = { setup: false, allowed: false, invite: '' }

describe('Connexion', () => {
  test(
    'connecte puis prévient le cadre de l’application',
    scenario(function* () {
      const s = yield* Story.make(AuthNoDeps, login)
      s.send(AuthMessage.Changed({ field: 'email', value: me.email }))
      s.send(AuthMessage.Changed({ field: 'password', value: 'secret' }))
      s.send(AuthMessage.Submitted({ existingAccount: false })).expectExact(AuthLogin)
      s.resolve(AuthLogin, me).expectExact(SignedIn)
      s.resolve(SignedIn, undefined)
    }),
  )

  test(
    'présente l’invitation sans demander l’email',
    scenario(function* () {
      const s = yield* HtmlScene.make(AuthNoDeps, { ...login, invite: 'jeton' })
      s.loaded('preview', {
        email: 'nina@example.test',
        role: 'member',
        workspaceName: 'Atelier',
        existingAccount: false,
      })
        .expect(Locator.text('Atelier · Membre · nina@example.test'))
        .toExist()
        .expect(HtmlLocator.role('button', { name: 'Activer mon compte' }))
        .toExist()
        .expect(HtmlLocator.role('textbox', { name: 'Email' }))
        .toBeAbsent()
    }),
  )

  test(
    'demande seulement le mot de passe d’un compte existant',
    scenario(function* () {
      const s = yield* HtmlScene.make(AuthNoDeps, { ...login, invite: 'jeton' })
      s.loaded('preview', {
        email: 'nina@example.test',
        role: 'member',
        workspaceName: 'Atelier',
        existingAccount: true,
      })
        .expect(HtmlLocator.role('button', { name: 'Rejoindre l’espace' }))
        .toExist()
        .expect(HtmlLocator.role('textbox', { name: 'Votre nom' }))
        .toBeAbsent()
    }),
  )

  test(
    'verrouille l’installation non autorisée',
    scenario(function* () {
      const s = yield* HtmlScene.make(AuthNoDeps, { ...login, setup: true })
      s.expect(
        Locator.text('L’installation est verrouillée. Configurez l’email administrateur côté serveur.'),
      ).toExist()
    }),
  )
})
