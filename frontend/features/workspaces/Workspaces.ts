import { Html } from 'effect/ui/html'
import { Layer, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Command, Component, UiSchema } from 'effect/ui'

import { Page } from '../../components/Page.ts'
import { Card } from '../../components/Card.ts'
import { roleLabels } from '../../lib/labels.ts'
import { Token } from '../../components/Token.ts'
import { refetch } from '../../effect/queries.ts'
import { Me } from '../../../src/domain/accounts.ts'
import { TextField } from '../../components/Fields.ts'
import { OpenWorkspace } from '../../effect/browser.ts'
import { ActionButton } from '../../components/Button.ts'
import { List, ListItem } from '../../components/List.ts'
import { EditorDialog } from '../../components/Dialog.ts'
import { Feedback, Loading } from '../../components/Feedback.ts'
import { errorMessage, resultError } from '../../effect/errors.ts'
import { WorkspacesCreate, WorkspacesList, WorkspacesRename, WorkspacesSwitch } from '../../api/workspaces.ts'

const Dialog = Schema.Union([
  Schema.TaggedStruct('Create', { name: Schema.String }),
  Schema.TaggedStruct('Rename', { name: Schema.String }),
])

export const WorkspacesMessage = UiSchema.TaggedEnum({
  RequestedCreate: {},
  RequestedRename: {},
  RequestedCloseDialog: {},
  UpdatedName: { name: Schema.String },
  SubmittedDialog: {},
  RequestedSwitch: { id: Schema.String },
  Opened: {},
  Renamed: {},
  Failed: { error: Schema.String },
  RequestedRetry: {},
})

const RetryList = refetch('workspaces/Retry', WorkspacesList)

const opened = Command.match({
  onSuccess: () => WorkspacesMessage.Opened(),
  onFailure: (error: unknown) => WorkspacesMessage.Failed({ error: errorMessage(error) }),
})

export const WorkspacesNoDeps = Html.component({
  name: 'Workspaces',
  props: Schema.Struct({ me: Me }),
  model: Schema.Struct({ dialog: Schema.NullOr(Dialog), error: Schema.String, success: Schema.String }),
  message: WorkspacesMessage,
  queries: { list: { query: WorkspacesList, args: () => ({}) } },
}).make({
  init: () => ({ dialog: null, error: '', success: '' }),
  update: {
    RequestedCreate: $ => $.evolve({ dialog: { _tag: 'Create', name: '' }, error: '', success: '' }),
    RequestedRename: $ => {
      return $.evolve({ dialog: { _tag: 'Rename', name: $.props.me.workspaceName }, error: '', success: '' })
    },
    RequestedCloseDialog: $ => $.evolve({ dialog: null }),
    UpdatedName: ($, { name }) => {
      const dialog = $.model.dialog
      return dialog ? $.evolve({ dialog: { ...dialog, name } }) : $.model
    },
    SubmittedDialog: $ => {
      const dialog = $.model.dialog
      if (!dialog) return $.model
      const next = $.evolve({ error: '' })
      if (dialog._tag === 'Create')
        return next.run(WorkspacesCreate.make({ payload: { name: dialog.name } }).pipe(opened))
      return next.run(
        WorkspacesRename.make({ payload: { name: dialog.name } }).pipe(
          Command.match({
            onSuccess: () => WorkspacesMessage.Renamed(),
            onFailure: error => WorkspacesMessage.Failed({ error: errorMessage(error) }),
          }),
        ),
      )
    },
    RequestedSwitch: ($, { id }) => $.evolve({ error: '' }).run(WorkspacesSwitch.make({ params: { id } }).pipe(opened)),
    Opened: $ => $.evolve({ dialog: null }).run(OpenWorkspace.make().pipe(Command.asNoop)),
    Renamed: $ => $.run(OpenWorkspace.make().pipe(Command.asNoop)),
    Failed: ($, { error }) => $.evolve({ error }),
    RequestedRetry: $ => $.run(RetryList.make().pipe(Command.asNoop)),
  },
  view: (h, model) => {
    const { me } = h.props
    const busy = h.isRunning(WorkspacesCreate) || h.isRunning(WorkspacesRename) || h.isRunning(WorkspacesSwitch)
    const dialog = model.dialog
    return Page(h, {
      title: 'Espaces de travail',
      description: 'Chaque espace a ses propres membres et ses propres données.',
      actions: [
        me.role === 'admin'
          ? ActionButton(h, { label: 'Renommer l’espace courant', onPress: WorkspacesMessage.RequestedRename() })
          : null,
        ActionButton(h, { label: 'Créer un espace', variant: 'primary', onPress: WorkspacesMessage.RequestedCreate() }),
      ],
      children: [
        Feedback(h, { success: model.success, error: dialog ? '' : model.error }),
        AsyncResult.match(h.queries.list, {
          onInitial: () => Loading(h, { error: '', retry: WorkspacesMessage.RequestedRetry() }),
          onFailure: () => {
            return Loading(h, { error: resultError(h.queries.list), retry: WorkspacesMessage.RequestedRetry() })
          },
          onSuccess: ({ value }) => {
            return Card(h, {
              title: 'Mes espaces',
              children: [
                List(h, {
                  label: 'Mes espaces',
                  dividers: true,
                  children: value.map(workspace => {
                    return ListItem(h, {
                      key: workspace.id,
                      dividers: true,
                      label: workspace.name,
                      description: roleLabels[workspace.role],
                      end: [
                        workspace.id === me.workspaceId
                          ? Token(h, 'Espace courant')
                          : ActionButton(h, {
                              label: 'Ouvrir',
                              busy,
                              onPress: WorkspacesMessage.RequestedSwitch({ id: workspace.id }),
                            }),
                      ],
                    })
                  }),
                }),
              ],
            })
          },
        }),
        dialog
          ? EditorDialog(h, {
              key: dialog._tag,
              open: true,
              title: dialog._tag === 'Create' ? 'Créer un espace de travail' : 'Renommer l’espace de travail',
              submitLabel: dialog._tag === 'Create' ? 'Créer et ouvrir' : 'Renommer',
              busy,
              error: model.error,
              onClose: WorkspacesMessage.RequestedCloseDialog(),
              onSubmit: WorkspacesMessage.SubmittedDialog(),
              children: [
                TextField(h, {
                  key: 'name',
                  label: 'Nom de l’espace',
                  required: true,
                  autoFocus: true,
                  value: dialog.name,
                  onUpdate: name => WorkspacesMessage.UpdatedName({ name }),
                }),
              ],
            })
          : null,
      ],
    })
  },
})

export const Workspaces = WorkspacesNoDeps.pipe(
  Component.provide(
    Layer.mergeAll(WorkspacesList.layer, WorkspacesCreate.layer, WorkspacesRename.layer, WorkspacesSwitch.layer),
  ),
)
