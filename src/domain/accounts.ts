import { Schema } from 'effect'

import { Email, RequiredText } from './shared.ts'

const passwordMessage = 'Le mot de passe doit contenir entre 12 et 200 caractères.'
export const NewPassword = Schema.String.check(
  Schema.isMinLength(12, { message: passwordMessage }),
  Schema.isMaxLength(200, { message: passwordMessage }),
)
export const Role = Schema.Literals(['admin', 'member'])
export type Role = typeof Role.Type
export const Me = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  email: Schema.String,
  role: Role,
  workspaceId: Schema.String,
  workspaceName: Schema.String,
})
export type Me = typeof Me.Type
export const Status = Schema.Struct({
  setupRequired: Schema.Boolean,
  setupAllowed: Schema.Boolean,
  me: Schema.NullOr(Me),
})
export const SetupInput = Schema.Struct({
  name: RequiredText('Nom'),
  workspaceName: RequiredText('Espace de travail'),
  email: Email,
  password: NewPassword,
})
export const LoginInput = Schema.Struct({ email: Email, password: Schema.String })
export const InviteInput = Schema.Struct({ email: Email, role: Role })
export const AcceptInput = Schema.Struct({ name: RequiredText('Nom'), password: NewPassword })
export const JoinInput = Schema.Struct({ password: Schema.String })
export const MemberInput = Schema.Struct({ role: Role, disabled: Schema.Boolean })
export const InvitePreview = Schema.Struct({
  email: Schema.String,
  role: Role,
  workspaceName: Schema.String,
  existingAccount: Schema.Boolean,
})
export const Member = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  email: Schema.String,
  role: Role,
  disabled: Schema.Number,
})
export const Invitation = Schema.Struct({
  id: Schema.String,
  email: Schema.String,
  role: Role,
  expires_at: Schema.String,
})
export const Team = Schema.Struct({ members: Schema.Array(Member), invitations: Schema.Array(Invitation) })
export const WorkspaceInput = Schema.Struct({ name: RequiredText('Espace de travail') })
export const WorkspaceSummary = Schema.Struct({ id: Schema.String, name: Schema.String, role: Role })
export const Workspaces = Schema.Array(WorkspaceSummary)

export class SetupLocked extends Schema.TaggedError<SetupLocked>()('SetupLocked', {}) {}
export class TooManyAttempts extends Schema.TaggedError<TooManyAttempts>()('TooManyAttempts', {}) {}
export class InvalidCredentials extends Schema.TaggedError<InvalidCredentials>()('InvalidCredentials', {}) {}
export class InvitationUnavailable extends Schema.TaggedError<InvitationUnavailable>()('InvitationUnavailable', {}) {}
export class AlreadyMember extends Schema.TaggedError<AlreadyMember>()('AlreadyMember', {}) {}
export class AccountExists extends Schema.TaggedError<AccountExists>()('AccountExists', {}) {}
export class SelfDemotion extends Schema.TaggedError<SelfDemotion>()('SelfDemotion', {}) {}
export class MemberNotFound extends Schema.TaggedError<MemberNotFound>()('MemberNotFound', {}) {}
export class WorkspaceNotFound extends Schema.TaggedError<WorkspaceNotFound>()('WorkspaceNotFound', {}) {}
export class LastAdmin extends Schema.TaggedError<LastAdmin>()('LastAdmin', {}) {}

export type AccountsError =
  | SetupLocked
  | TooManyAttempts
  | InvalidCredentials
  | InvitationUnavailable
  | AlreadyMember
  | AccountExists
  | SelfDemotion
  | MemberNotFound
  | WorkspaceNotFound
  | LastAdmin

export const SESSION_DAYS = 30
export const INVITATION_DAYS = 7
export const LOGIN_WINDOW = 15 * 60 * 1000
export const MAX_EMAIL_ATTEMPTS = 5
export const MAX_IP_ATTEMPTS = 30
