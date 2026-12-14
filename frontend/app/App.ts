import { Html } from 'effect/ui/html'
import { Layer, Schema, Stream } from 'effect'
import { AsyncResult, Reactivity } from 'effect/reactivity'
import { Command, Component, Subscription, UiSchema } from 'effect/ui'

import { APP_NAME } from './brand.ts'
import { routeContent } from './routes.ts'
import { AuthLogout } from '../api/auth.ts'
import { Page } from '../components/Page.ts'
import { Text } from '../components/Text.ts'
import { roleLabels } from '../lib/labels.ts'
import { Shell } from '../components/Shell.ts'
import { refetch } from '../effect/queries.ts'
import { SESSION_EXPIRED } from '../lib/api.ts'
import { Me } from '../../src/domain/accounts.ts'
import { Loading } from '../components/Feedback.ts'
import { workspaceChanges } from '../effect/sync.ts'
import { LinkButton } from '../components/Button.ts'
import { CommandBar } from '../command/CommandBar.ts'
import { workspaceKeys } from '../effect/ApiClient.ts'
import { shell } from '../../styled-system/recipes/index.js'
import { ForgetSession, Session } from '../effect/session.ts'
import { errorMessage, resultError } from '../effect/errors.ts'
import { navGroups, sectionPages, sections } from './sections.ts'
import {
  ClearInvite,
  crumbChanges,
  navigate,
  HashRoute,
  hashChanges,
  inviteToken,
  narrowChanges,
  SetTheme,
  SIGNED_IN,
  ThemeMode,
  windowEvents,
} from '../effect/browser.ts'

const Auth = Component.lazy('Auth', () => import('../features/auth/Auth.ts').then(module => module.Auth))

const themeLabels: Record<ThemeMode, string> = { light: 'Clair', dark: 'Sombre', system: 'Système' }

export const AppMessage = UiSchema.TaggedEnum({
  Routed: { route: HashRoute },
  Narrowed: { narrow: Schema.Boolean },
  Crumbed: { label: Schema.String },
  ToggledNav: {},
  ToggledDrawer: { open: Schema.Boolean },
  PickedTheme: { value: Schema.String },
  PickedAccount: { value: Schema.String },
  LoggedOut: {},
  FailedLogout: { error: Schema.String },
  Refreshed: {},
  SignedIn: {},
})

const RetrySession = refetch('app/RetrySession', Session)

const visibleSections = (me: Me) => sections.filter(item => !item.adminOnly || me.role === 'admin')

export const App = Html.component({
  name: 'App',
  props: Schema.Struct({ theme: ThemeMode, origin: Schema.String }),
  model: Schema.Struct({
    route: HashRoute,
    narrow: Schema.Boolean,
    crumb: Schema.String,
    navCollapsed: Schema.Boolean,
    drawerOpen: Schema.Boolean,
    theme: ThemeMode,
    error: Schema.String,
  }),
  message: AppMessage,
  queries: { session: { query: Session, args: () => ({}) } },
})
  .make({
    init: ({ props }) => {
      return {
        route: { path: 'overview', query: '', today: '' },
        narrow: false,
        crumb: '',
        navCollapsed: false,
        drawerOpen: false,
        theme: props.theme,
        error: '',
      }
    },
    update: {
      Routed: ($, { route }) => {
        const moved = route.path !== $.model.route.path || route.query !== $.model.route.query
        return $.evolve({ route, drawerOpen: false, ...(moved ? { crumb: '' } : {}) })
      },
      Narrowed: ($, { narrow }) => $.evolve({ narrow }),
      Crumbed: ($, { label }) => $.evolve({ crumb: label }),
      ToggledNav: $ => $.evolve({ navCollapsed: !$.model.navCollapsed }),
      ToggledDrawer: ($, { open }) => $.evolve({ drawerOpen: open }),
      PickedTheme: ($, { value }) => {
        const mode = ThemeMode.literals.find(item => item === value)
        return mode ? $.evolve({ theme: mode }).run(SetTheme.make({ mode }).pipe(Command.asNoop)) : $
      },
      PickedAccount: ($, { value }) => {
        if (value === 'workspaces') return $.run(navigate('#workspaces'))
        if (value !== 'logout') return $
        return $.evolve({ error: '' }).run(
          AuthLogout.make({}).pipe(
            Command.match({
              onSuccess: () => AppMessage.LoggedOut(),
              onFailure: error => AppMessage.FailedLogout({ error: errorMessage(error) }),
            }),
          ),
        )
      },
      LoggedOut: $ => {
        return $.run(ForgetSession.make().pipe(Command.asNoop)).run(RetrySession.make().pipe(Command.asNoop))
      },
      FailedLogout: ($, { error }) => $.evolve({ error }),
      Refreshed: $ => $.run(RetrySession.make().pipe(Command.asNoop)),
      SignedIn: $ => $.run(ClearInvite.make().pipe(Command.asNoop)).run(RetrySession.make().pipe(Command.asNoop)),
    },
    subscriptions: () => {
      return [
        Subscription.make('hash', hashChanges.pipe(Stream.map(route => AppMessage.Routed({ route })))),
        Subscription.make('narrow', narrowChanges.pipe(Stream.map(narrow => AppMessage.Narrowed({ narrow })))),
        Subscription.make('crumb', crumbChanges.pipe(Stream.map(label => AppMessage.Crumbed({ label })))),
        Subscription.make('expired', windowEvents(SESSION_EXPIRED).pipe(Stream.map(() => AppMessage.Refreshed()))),
        Subscription.make('signedIn', windowEvents(SIGNED_IN).pipe(Stream.map(() => AppMessage.SignedIn()))),
        Subscription.make(
          'sync',
          workspaceChanges.pipe(
            Stream.mapEffect(() => Reactivity.invalidate(workspaceKeys)),
            Stream.drain,
          ),
        ),
      ]
    },
    view: (h, model) => {
      const parts = shell()
      const status = AsyncResult.getOrElse(h.queries.session, () => null)
      if (!status) {
        return h.div
          .class(parts.notice)
          .children(Loading(h, { error: resultError(h.queries.session), retry: AppMessage.Refreshed() }))
      }
      const invite = inviteToken()
      if (!status.me || invite) {
        return Auth(h, {
          key: 'auth',
          props: { setup: status.setupRequired, allowed: status.setupAllowed, invite },
          fallback: () => h.div.class(parts.notice).children(Text(h, { tone: 'muted' }).children('Chargement…')),
        })
      }
      const me = status.me
      const { path, query, today } = model.route
      const [destination, id, sub] = path.split('/')
      const section = sections.find(item => item.id === destination) ?? sections[0]
      const visible = visibleSections(me)
      const allowed = visible.some(item => item.id === section.id)
      const groups = navGroups.map(group => {
        return {
          id: group.id,
          title: group.title,
          hidden: group.isHeaderHidden,
          links: visible
            .filter(item => item.group === group.id)
            .map(item => {
              const pages = (sectionPages[item.id] ?? []).filter(page => !page.adminOnly || me.role === 'admin')
              const here = item.id === section.id
              return {
                id: item.id,
                label: item.label,
                href: '#' + item.id,
                icon: item.icon,
                current: here,
                links:
                  pages.length < 2
                    ? []
                    : pages.map(page => {
                        return {
                          id: item.id + '/' + (page.id || 'index'),
                          label: page.label,
                          href: '#' + item.id + (page.id ? '/' + page.id : ''),
                          current:
                            here && (page.id ? id === page.id : !pages.some(other => other.id && other.id === id)),
                        }
                      }),
              }
            }),
        }
      })
      const detail = Boolean(id || query) && model.crumb
      const crumbs = [
        { label: me.workspaceName, href: '#overview' },
        ...(detail
          ? [{ label: section.label, href: '#' + section.id }, { label: model.crumb }]
          : [{ label: section.label }]),
      ]
      const content = allowed
        ? routeContent(h, { section: section.id, id, sub, query, me, today, origin: h.props.origin })
        : Page(h, {
            title: 'Accès réservé',
            children: [
              Text(h).children('Cette rubrique n’est pas accessible avec votre rôle.'),
              LinkButton(h, { label: 'Revenir à l’accueil', href: '#overview' }),
            ],
          })
      return Shell(h, {
        brand: { title: APP_NAME, subtitle: me.workspaceName, href: '#overview' },
        groups,
        crumbs,
        narrow: model.narrow,
        collapsed: model.navCollapsed,
        drawerOpen: model.drawerOpen,
        onCollapse: AppMessage.ToggledNav(),
        onDrawer: open => AppMessage.ToggledDrawer({ open }),
        error: model.error,
        account: {
          name: me.name,
          detail: roleLabels[me.role],
          actions: [
            ...ThemeMode.literals.map(mode => {
              return {
                value: 'theme:' + mode,
                label: themeLabels[mode] + (mode === model.theme ? ' ✓' : ''),
                group: 'Thème',
              }
            }),
            { value: 'workspaces', label: 'Changer d’espace de travail', group: me.workspaceName },
            { value: 'logout', label: 'Se déconnecter', group: me.workspaceName },
          ],
          onPick: value => {
            return value.startsWith('theme:')
              ? AppMessage.PickedTheme({ value: value.slice('theme:'.length) })
              : AppMessage.PickedAccount({ value })
          },
        },
        tools: [
          CommandBar(h, {
            key: 'command',
            props: { me, destinations: visible.map(item => item.id), compact: true },
          }),
        ],
        children: [content],
      })
    },
  })
  .pipe(Component.provide(Layer.mergeAll(Session.layer, AuthLogout.layer)))
