// Généré par scripts/generate-ui-api.ts depuis src/api/Api.ts : ne pas modifier.
import { UiHttpApi } from 'effect/ui'

import { Api } from '../../src/api/Api.ts'
import { ApiClient, workspaceKeys } from '../effect/ApiClient.ts'

const target = { api: Api, client: ApiClient, group: 'workspaces' } as const

export class WorkspacesList extends UiHttpApi.QueryService<WorkspacesList>()('workspaces/list', {
  ...target,
  endpoint: 'list',
  staleTime: '30 seconds',
  reactivityKeys: () => workspaceKeys,
}) {}

export class WorkspacesCreate extends UiHttpApi.CommandService<WorkspacesCreate>()('workspaces/create', {
  ...target,
  endpoint: 'create',
  invalidates: () => [WorkspacesList],
}) {}

export class WorkspacesSwitch extends UiHttpApi.CommandService<WorkspacesSwitch>()('workspaces/switch', {
  ...target,
  endpoint: 'switch',
  invalidates: () => [WorkspacesList],
}) {}

export class WorkspacesRename extends UiHttpApi.CommandService<WorkspacesRename>()('workspaces/rename', {
  ...target,
  endpoint: 'rename',
  invalidates: () => [WorkspacesList],
}) {}
