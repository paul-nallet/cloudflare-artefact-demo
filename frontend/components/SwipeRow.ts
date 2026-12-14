import { Schema } from 'effect'
import { Html } from 'effect/ui/html'
import { Swipe } from 'effect/ui/kit'
import { Mount, UiSchema } from 'effect/ui'
import { Delete02Icon } from '@hugeicons/core-free-icons'

import { Icon } from './Icon.ts'
import { list, swipeRow } from '../../styled-system/recipes/index.js'

const SwipeMessage = UiSchema.TaggedEnum({ StartedSwipe: {}, CancelledSwipe: {}, DismissedRow: {} })

export const SwipeRowEvents = UiSchema.TaggedEnum({ Dismissed: {} })

export const SwipeRow = Html.component({
  name: 'SwipeRow',
  props: Schema.Struct({
    label: Schema.String,
    description: Schema.optional(Schema.String),
    actionLabel: Schema.String,
  }),
  model: Schema.Struct({ swiping: Schema.Boolean }),
  message: SwipeMessage,
  events: SwipeRowEvents,
}).make({
  init: () => ({ swiping: false }),
  update: {
    StartedSwipe: $ => $.evolve({ swiping: true }),
    CancelledSwipe: $ => $.evolve({ swiping: false }),
    DismissedRow: $ => $.evolve({ swiping: false }).emit(SwipeRowEvents.Dismissed()),
  },
  view: (h, model) => {
    const parts = swipeRow()
    const item = list({ dividers: true })
    const { actionLabel, description, label } = h.props
    return h.div.class(parts.root).children(
      h.span.class(parts.action).attr('aria-hidden', 'true').children(Icon(h, Delete02Icon), actionLabel),
      h.div
        .class(parts.content)
        .attrs(model.swiping ? { 'data-swiping': '' } : {})
        .onMount(
          Swipe.TrackSwipe({ directions: ['left'], distance: 80 }).pipe(
            Mount.map(event => {
              if (event._tag === 'Started') return SwipeMessage.StartedSwipe()
              if (event._tag === 'Cancelled') return SwipeMessage.CancelledSwipe()
              return SwipeMessage.DismissedRow()
            }),
          ),
        )
        .children(
          h.div
            .class(item.item)
            .children(
              h.span
                .class(item.main)
                .children(
                  h.span.class(item.label).children(label),
                  description ? h.span.class(item.description).children(description) : null,
                ),
            ),
        ),
    )
  },
})
