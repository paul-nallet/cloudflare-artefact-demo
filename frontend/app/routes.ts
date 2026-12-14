import { Schema } from 'effect'
import { Component } from 'effect/ui'
import type { Html } from 'effect/ui/html'

import { Text } from '../components/Text.ts'
import { Me } from '../../src/domain/accounts.ts'

const page = Component.lazy

const Overview = page('Overview', () => import('../features/overview/Overview.ts').then(module => module.Overview))
const Team = page('Team', () => import('../features/team/Team.ts').then(module => module.Team))
const Workspaces = page('Workspaces', () => {
  return import('../features/workspaces/Workspaces.ts').then(module => module.Workspaces)
})

export const RouteInput = Schema.Struct({
  section: Schema.String,
  id: Schema.UndefinedOr(Schema.String),
  sub: Schema.UndefinedOr(Schema.String),
  query: Schema.String,
  me: Me,
  today: Schema.String,
  origin: Schema.String,
})
export type RouteInput = typeof RouteInput.Type

const loading = <M>(h: Html.H<M>) => {
  return () => h.p.attr('role', 'status').children(Text(h, { tone: 'muted' }).children('Chargement…'))
}

export const routeContent = <M>(h: Html.H<M>, route: RouteInput) => {
  const { section, id, me, query, origin } = route
  const key = [section, id, route.sub].filter(Boolean).join('/') + (query ? '?' + query : '')
  const fallback = loading(h)
  switch (section) {
    case 'workspaces':
      return Workspaces(h, { key, props: { me }, fallback })
    case 'team':
      return Team(h, { key, props: { me, origin }, fallback })
    default:
      return Overview(h, { key, props: { me }, fallback })
  }
}
