import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Select } from 'effect/ui/kit'
import { ArrowDown01Icon, Tick02Icon } from '@hugeicons/core-free-icons'

import { Icon } from './Icon.ts'
import { field, selectMenu } from '../../styled-system/recipes/index.js'

export const SelectMenuOption = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  disabled: Schema.optional(Schema.Boolean),
})

const SelectMenuMessage = UiSchema.TaggedEnum({
  RequestedOpenSelect: {},
  RequestedCloseSelect: {},
  PickedOption: { value: Schema.NullOr(Schema.String) },
})

export const SelectMenuEvents = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

export const SelectMenu = Html.component({
  name: 'SelectMenu',
  props: Schema.Struct({
    label: Schema.String,
    value: Schema.NullOr(Schema.String),
    options: Schema.Array(SelectMenuOption),
    placeholder: Schema.optional(Schema.String),
    description: Schema.optional(Schema.String),
    error: Schema.optional(Schema.String),
    disabled: Schema.optional(Schema.Boolean),
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: SelectMenuMessage,
  events: SelectMenuEvents,
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenSelect: $ => $.evolve({ open: true }),
    RequestedCloseSelect: $ => $.evolve({ open: false }),
    PickedOption: ($, { value }) => {
      const closed = $.evolve({ open: false })
      return value === null ? closed : closed.emit(SelectMenuEvents.Picked({ value }))
    },
  },
  view: (h, model) => {
    const frame = field({ hiddenLabel: false })
    const parts = selectMenu()
    const { description, disabled, error, label, options, placeholder, value } = h.props
    return Select(h, {
      props: {
        open: model.open,
        value,
        items: options.map(option => {
          return { value: option.value, label: option.label, disabled: option.disabled === true }
        }),
        placeholder: placeholder ?? 'Choisir…',
        disabled: disabled === true,
        side: 'bottom',
        sideOffset: 4,
        alignItemWithTrigger: false,
      },
      onEmit: {
        RequestedOpen: () => SelectMenuMessage.RequestedOpenSelect(),
        RequestedClose: () => SelectMenuMessage.RequestedCloseSelect(),
        Picked: picked => {
          return SelectMenuMessage.PickedOption({ value: typeof picked.value === 'string' ? picked.value : null })
        },
        Settled: () => undefined,
      },
      view: s => {
        return h.div.class(frame.root).children(
          s.label(h.div.class(frame.label)).children(label),
          description ? h.p.class(frame.description).children(description) : null,
          s
            .trigger(h.button.class(parts.trigger).attrs(error ? { 'aria-invalid': 'true' } : {}))
            .children(
              s.value(h.span.class(parts.value)),
              s.icon(h.span.class(parts.icon)).children(Icon(h, ArrowDown01Icon)),
            ),
          s.positioner(h.div.class(parts.positioner)).children(
            s.popup(h.div.class(parts.popup)).children(
              options.map(option => {
                return s
                  .item({ element: h.div.key(option.value).class(parts.item), value: option.value })
                  .children(
                    s.itemText(h.div).children(option.label),
                    s
                      .itemIndicator({ element: h.span.class(parts.indicator), value: option.value })
                      ?.children(Icon(h, Tick02Icon)) ?? null,
                  )
              }),
            ),
          ),
          error ? h.p.class(frame.error).attr('role', 'alert').children(error) : null,
        )
      },
    })
  },
})
