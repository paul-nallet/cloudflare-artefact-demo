import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { PreviewCard } from 'effect/ui/kit'

import { previewCard } from '../../styled-system/recipes/index.js'

const PreviewMessage = UiSchema.TaggedEnum({ RequestedOpenPreview: {}, RequestedClosePreview: {} })

export const PreviewLink = Html.component({
  name: 'PreviewLink',
  props: Schema.Struct({ href: Schema.String, label: Schema.String, title: Schema.String }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: PreviewMessage,
  slots: ['content'],
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenPreview: $ => $.evolve({ open: true }),
    RequestedClosePreview: $ => $.evolve({ open: false }),
  },
  view: (h, model) => {
    const parts = previewCard()
    const { href, label, title } = h.props
    return PreviewCard(h, {
      props: { open: model.open, side: 'bottom', align: 'start', sideOffset: 6 },
      onEmit: {
        RequestedOpen: () => PreviewMessage.RequestedOpenPreview(),
        RequestedClose: () => PreviewMessage.RequestedClosePreview(),
        Settled: () => undefined,
      },
      view: card => {
        return h.span.children(
          card.trigger({ element: h.a.class(parts.trigger).attr('href', href), delay: 400 }).children(label),
          card
            .portal(h.div)
            ?.children(
              card
                .positioner(h.div.class(parts.positioner))
                .children(
                  card
                    .popup(h.div.class(parts.popup))
                    .children(
                      h.p.class(parts.title).children(title),
                      h.div.class(parts.body).children(h.slots.content),
                    ),
                ),
            ) ?? null,
        )
      },
    })
  },
})
