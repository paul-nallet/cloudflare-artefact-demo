import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { DateTime, Schema } from 'effect'
import { RangeCalendar } from 'effect/ui/kit'
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons'

import { Icon } from './Icon.ts'
import { buttonClass } from './Button.ts'
import { rangeCalendar } from '../../styled-system/recipes/index.js'

export const DateRange = Schema.Struct({ start: Schema.String, end: Schema.String })
export type DateRange = typeof DateRange.Type

const CalendarMessage = UiSchema.TaggedEnum({
  ChangedMonth: { month: Schema.String },
  PickedRange: { start: Schema.String, end: Schema.String },
})

export const DateRangeEvents = UiSchema.TaggedEnum({ Picked: { start: Schema.String, end: Schema.String } })

const monthOf = (date: string) => date.slice(0, 7) + '-01'

export const DateRangeCalendar = Html.component({
  name: 'DateRangeCalendar',
  props: Schema.Struct({
    label: Schema.String,
    today: Schema.String,
    value: Schema.NullOr(DateRange),
    months: Schema.optional(Schema.Number),
  }),
  model: Schema.Struct({ month: Schema.String }),
  message: CalendarMessage,
  events: DateRangeEvents,
}).make({
  init: ({ props }) => ({ month: monthOf(props.value?.start ?? props.today) }),
  update: {
    ChangedMonth: ($, { month }) => $.evolve({ month }),
    PickedRange: ($, { end, start }) => $.emit(DateRangeEvents.Picked({ start, end })),
  },
  view: (h, model) => {
    const parts = rangeCalendar()
    const { label, months, today, value } = h.props
    const nav = buttonClass({ variant: 'ghost', size: 'sm', iconOnly: true })
    return RangeCalendar(h, {
      props: {
        month: DateTime.makeUnsafe(model.month),
        today: DateTime.makeUnsafe(today),
        months: months ?? 1,
        firstDayOfWeek: 1,
        locale: 'fr-FR',
        value: value === null ? null : { start: DateTime.makeUnsafe(value.start), end: DateTime.makeUnsafe(value.end) },
      },
      onEmit: {
        Picked: ({ end, start }) => {
          return CalendarMessage.PickedRange({
            start: DateTime.formatIsoDateUtc(start),
            end: DateTime.formatIsoDateUtc(end),
          })
        },
        RequestedMonth: ({ month }) => CalendarMessage.ChangedMonth({ month: DateTime.formatIsoDateUtc(month) }),
      },
      view: calendar => {
        return calendar.root(h.div.class(parts.root).attrs({ 'role': 'group', 'aria-label': label })).children(
          h.div
            .class(parts.header)
            .children(
              calendar
                .previous(h.button.class(nav).attr('aria-label', 'Mois précédent'))
                .children(Icon(h, ArrowLeft01Icon)),
              h.span.class(parts.label).children(label),
              calendar.next(h.button.class(nav).attr('aria-label', 'Mois suivant')).children(Icon(h, ArrowRight01Icon)),
            ),
          h.div.class(parts.months).children(
            calendar.months.map(month => {
              return h.div
                .key(month.title)
                .class(parts.month)
                .children(
                  month.heading(h.h3.class(parts.title)).children(month.title),
                  month.grid(h.table.class(parts.grid)).children(
                    h.thead(
                      h.tr(
                        calendar.weekdays.map((weekday, index) => {
                          return calendar
                            .weekday({ element: h.th.key(String(index)).class(parts.weekday), index })
                            .attr('abbr', weekday.long)
                            .children(weekday.short)
                        }),
                      ),
                    ),
                    h.tbody(
                      month.weeks.map((week, row) => {
                        return h.tr.key(String(row)).children(
                          week.map(date => {
                            const iso = DateTime.formatIsoDateUtc(date)
                            return month
                              .cell({ element: h.td.key(iso).class(parts.cell), date })
                              .children(
                                month
                                  .day({ element: h.button.key(iso).class(parts.day), date })
                                  .children(String(DateTime.getPartUtc(date, 'day'))),
                              )
                          }),
                        )
                      }),
                    ),
                  ),
                )
            }),
          ),
        )
      },
    })
  },
})
