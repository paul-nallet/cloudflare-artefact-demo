import { Schema, SchemaIssue } from 'effect'
import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiMiddleware, HttpApiSecurity } from 'effect/http-api'

import { SyncState } from '../domain/sync.ts'
import { Health, Ok } from '../domain/shared.ts'
import { CurrentUser } from '../domain/CurrentUser.ts'
import {
  AcceptInput,
  InviteInput,
  InvitePreview,
  JoinInput,
  LoginInput,
  Me,
  MemberInput,
  SetupInput,
  Status,
  Team,
  WorkspaceInput,
  Workspaces,
} from '../domain/accounts.ts'

export class BadRequest extends Schema.TaggedError<BadRequest>()(
  'BadRequest',
  { error: Schema.String },
  { httpApiStatus: 400 },
) {}
export class Unauthorized extends Schema.TaggedError<Unauthorized>()(
  'Unauthorized',
  { error: Schema.String },
  { httpApiStatus: 401 },
) {}
export class Forbidden extends Schema.TaggedError<Forbidden>()(
  'Forbidden',
  { error: Schema.String },
  { httpApiStatus: 403 },
) {}
export class NotFound extends Schema.TaggedError<NotFound>()(
  'NotFound',
  { error: Schema.String },
  { httpApiStatus: 404 },
) {}
export class Conflict extends Schema.TaggedError<Conflict>()(
  'Conflict',
  { error: Schema.String },
  { httpApiStatus: 409 },
) {}
export class TooManyRequests extends Schema.TaggedError<TooManyRequests>()(
  'TooManyRequests',
  { error: Schema.String },
  { httpApiStatus: 429 },
) {}
export class ServiceUnavailable extends Schema.TaggedError<ServiceUnavailable>()(
  'ServiceUnavailable',
  { error: Schema.String },
  { httpApiStatus: 503 },
) {}
export const errors = [BadRequest, Unauthorized, Forbidden, NotFound, Conflict, TooManyRequests] as const
const invalidData = 'Données invalides.'
const annotatedMessage = (issue: SchemaIssue.Leaf) => {
  const message = 'ast' in issue ? issue.ast.annotations?.message : undefined
  return typeof message === 'string' ? message : undefined
}
const formatIssue = SchemaIssue.makeFormatterStandardSchemaV1({
  leafHook: issue => annotatedMessage(issue) ?? invalidData,
  checkHook: issue => SchemaIssue.defaultCheckHook(issue) ?? invalidData,
})
export const issueMessage = (issue: SchemaIssue.Issue) => formatIssue(issue).issues[0]?.message ?? invalidData
export { CurrentUser }
export const Session = HttpApiSecurity.apiKey({ key: 'app_session', in: 'cookie' })
export class Authorization extends HttpApiMiddleware.Service<Authorization, { provides: CurrentUser }>()(
  'app/Authorization',
  { error: errors, security: { session: Session } },
) {}
export class SameOrigin extends HttpApiMiddleware.Service<SameOrigin>()('app/SameOrigin', {
  error: Forbidden,
}) {}
const id = { id: Schema.String }

export class SystemGroup extends HttpApiGroup.make('system').add(
  HttpApiEndpoint.get('health', '/health', { success: Health }),
) {}
export class AuthGroup extends HttpApiGroup.make('auth')
  .add(
    HttpApiEndpoint.get('status', '/auth/status', { success: Status, error: errors }),
    HttpApiEndpoint.post('setup', '/auth/setup', { payload: SetupInput, success: Me, error: errors }),
    HttpApiEndpoint.post('login', '/auth/login', { payload: LoginInput, success: Me, error: errors }),
    HttpApiEndpoint.post('logout', '/auth/logout', { success: Ok, error: errors }),
    HttpApiEndpoint.get('preview', '/auth/invitations/:id', { params: id, success: InvitePreview, error: errors }),
    HttpApiEndpoint.post('accept', '/auth/invitations/:id', {
      params: id,
      payload: AcceptInput,
      success: Me,
      error: errors,
    }),
    HttpApiEndpoint.post('join', '/auth/invitations/:id/join', {
      params: id,
      payload: JoinInput,
      success: Me,
      error: errors,
    }),
  )
  .middleware(SameOrigin) {}
export class WorkspacesGroup extends HttpApiGroup.make('workspaces')
  .add(
    HttpApiEndpoint.get('list', '/workspaces', { success: Workspaces, error: errors }),
    HttpApiEndpoint.post('create', '/workspaces', { payload: WorkspaceInput, success: Me, error: errors }),
    HttpApiEndpoint.post('switch', '/workspaces/:id/switch', { params: id, success: Me, error: errors }),
    HttpApiEndpoint.patch('rename', '/workspaces/current', { payload: WorkspaceInput, success: Ok, error: errors }),
  )
  .middleware(Authorization) {}
export class TeamGroup extends HttpApiGroup.make('team')
  .add(
    HttpApiEndpoint.get('list', '/team', { success: Team, error: errors }),
    HttpApiEndpoint.post('invite', '/team/invitations', {
      payload: InviteInput,
      success: Schema.Struct({ token: Schema.String }),
      error: errors,
    }),
    HttpApiEndpoint.delete('revoke', '/team/invitations/:id', { params: id, success: Ok, error: errors }),
    HttpApiEndpoint.patch('member', '/team/members/:id', {
      params: id,
      payload: MemberInput,
      success: Ok,
      error: errors,
    }),
  )
  .middleware(Authorization) {}
export class SyncGroup extends HttpApiGroup.make('sync')
  .add(HttpApiEndpoint.get('state', '/sync', { success: SyncState, error: errors }))
  .middleware(Authorization) {}
export class Api extends HttpApi.make('app')
  .add(SystemGroup)
  .add(AuthGroup)
  .add(WorkspacesGroup)
  .add(TeamGroup)
  .add(SyncGroup)
  .prefix('/api') {}
