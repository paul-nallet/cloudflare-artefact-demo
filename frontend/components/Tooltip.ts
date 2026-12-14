import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Tooltip as KitTooltip } from 'effect/ui/kit'

import { buttonClass } from './Button.ts'
import { tooltip } from '../../styled-system/recipes/index.js'

const TooltipMessage = UiSchema.TaggedEnum({
  RequestedOpenTooltip: {},
  RequestedCloseTooltip: {},
  PressedTrigger: {},
})

export const TooltipEvents = UiSchema.TaggedEnum({ Pressed: {} })

export const Tooltip = Html.component({
  name: 'Tooltip',
  props: Schema.Struct({
    text: Schema.String,
    label: Schema.optional(Schema.String),
    variant: Schema.optional(Schema.Literals(['secondary', 'ghost', 'primary'])),
    iconOnly: Schema.optional(Schema.Boolean),
    side: Schema.optional(Schema.Literals(['top', 'bottom', 'left', 'right'])),
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: TooltipMessage,
  events: TooltipEvents,
  slots: ['trigger'],
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenTooltip: $ => $.evolve({ open: true }),
    RequestedCloseTooltip: $ => $.evolve({ open: false }),
    PressedTrigger: $ => $.emit(TooltipEvents.Pressed()),
  },
  view: (h, model) => {
    const parts = tooltip()
    const { iconOnly, label, side, text, variant } = h.props
    return KitTooltip(h, {
      props: { open: model.open, side: side ?? 'top', sideOffset: 6, describesTrigger: label !== undefined },
      onEmit: {
        RequestedOpen: () => TooltipMessage.RequestedOpenTooltip(),
        RequestedClose: () => TooltipMessage.RequestedCloseTooltip(),
      },
      view: t => {
        return h.span.children(
          t
            .trigger(
              h.button
                .class(buttonClass({ variant: variant ?? 'ghost', iconOnly: iconOnly === true }))
                .attrs({ 'type': 'button', 'aria-label': label ?? text })
                .on('click', TooltipMessage.PressedTrigger()),
            )
            .children(h.slots.trigger),
          t.positioner(h.div.class(parts.positioner)).children(t.popup(h.div.class(parts.popup)).children(text)),
        )
      },
    })
  },
})
