import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Popover } from 'effect/ui/kit'

import { buttonClass } from './Button.ts'
import { popover } from '../../styled-system/recipes/index.js'

const PopoverMessage = UiSchema.TaggedEnum({ RequestedOpenPopover: {}, RequestedClosePopover: {} })

export const PopoverButton = Html.component({
  name: 'PopoverButton',
  props: Schema.Struct({
    label: Schema.String,
    title: Schema.String,
    description: Schema.optional(Schema.String),
    variant: Schema.optional(Schema.Literals(['secondary', 'ghost', 'primary'])),
    iconOnly: Schema.optional(Schema.Boolean),
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: PopoverMessage,
  slots: ['trigger', 'content'],
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenPopover: $ => $.evolve({ open: true }),
    RequestedClosePopover: $ => $.evolve({ open: false }),
  },
  view: (h, model) => {
    const parts = popover()
    const { description, iconOnly, label, title, variant } = h.props
    return Popover(h, {
      props: { open: model.open, side: 'bottom', align: 'start', sideOffset: 4 },
      onEmit: {
        RequestedOpen: () => PopoverMessage.RequestedOpenPopover(),
        RequestedClose: () => PopoverMessage.RequestedClosePopover(),
        Settled: () => undefined,
      },
      view: p => {
        return h.div.class(parts.root).children(
          p
            .trigger({
              element: h.button
                .class(buttonClass({ variant: variant ?? 'secondary', iconOnly: iconOnly === true }))
                .attrs(iconOnly ? { 'aria-label': label, 'title': label } : {}),
            })
            .children(h.slots.trigger),
          p
            .portal(h.div)
            ?.children(
              p
                .positioner(h.div.class(parts.positioner))
                .children(
                  p
                    .popup(h.div.class(parts.popup))
                    .children(
                      h.div(
                        p.title(h.h2.class(parts.heading)).children(title),
                        description ? p.description(h.p.class(parts.description)).children(description) : null,
                      ),
                      h.slots.content,
                    ),
                ),
            ) ?? null,
        )
      },
    })
  },
})
