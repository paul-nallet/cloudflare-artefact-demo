import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Menu } from 'effect/ui/kit'
import { Html } from 'effect/ui/html'

import { Avatar } from './Avatar.ts'
import { MenuAction } from './ActionMenu.ts'
import { menu, shell } from '../../styled-system/recipes/index.js'

const AccountMenuMessage = UiSchema.TaggedEnum({
  RequestedOpenAccount: {},
  RequestedCloseAccount: {},
  PickedAccountItem: { value: Schema.String },
})

export const AccountMenuEvents = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

export const AccountMenu = Html.component({
  name: 'AccountMenu',
  props: Schema.Struct({ name: Schema.String, detail: Schema.String, actions: Schema.Array(MenuAction) }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: AccountMenuMessage,
  events: AccountMenuEvents,
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenAccount: $ => $.evolve({ open: true }),
    RequestedCloseAccount: $ => $.evolve({ open: false }),
    PickedAccountItem: ($, { value }) => $.evolve({ open: false }).emit(AccountMenuEvents.Picked({ value })),
  },
  view: (h, model) => {
    const parts = menu()
    const look = shell()
    const { actions, detail, name } = h.props
    const groups = [...new Set(actions.map(action => action.group ?? ''))]
    return Menu(h, {
      props: {
        open: model.open,
        side: 'top',
        align: 'start',
        items: actions.map(action => {
          return { value: action.value, label: action.label, disabled: action.disabled === true }
        }),
      },
      onEmit: {
        RequestedOpen: () => AccountMenuMessage.RequestedOpenAccount(),
        RequestedClose: () => AccountMenuMessage.RequestedCloseAccount(),
        Picked: ({ value }) => AccountMenuMessage.PickedAccountItem({ value }),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined,
      },
      view: m => {
        return h.div.children(
          m
            .trigger({
              element: h.button.class(look.account).attrs({ 'aria-label': 'Compte de ' + name + ' · ' + detail }),
            })
            .children(
              Avatar(h, { key: 'avatar', name, size: 'md' }),
              h.span
                .class(look.accountText)
                .children(
                  h.span.class(look.accountName).children(name),
                  h.span.class(look.accountDetail).children(detail),
                ),
            ),
          m.positioner(h.div.class(parts.positioner)).children(
            m.popup(h.div.class(parts.popup)).children(
              groups.flatMap((group, index) => {
                return [
                  index > 0 ? m.separator(h.div.class(parts.separator)).key('sep:' + group) : null,
                  group
                    ? h.div
                        .key('label:' + group)
                        .class(parts.groupLabel)
                        .children(group)
                    : null,
                  ...actions
                    .filter(action => (action.group ?? '') === group)
                    .map(action => {
                      return m
                        .item({
                          element: h.div.class(parts.item).attrs(action.danger ? { 'data-danger': '' } : {}),
                          value: action.value,
                        })
                        .key(action.value)
                        .children(action.label)
                    }),
                ]
              }),
            ),
          ),
        )
      },
    })
  },
})
