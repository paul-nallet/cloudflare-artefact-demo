import type { Html } from 'effect/ui/html'
import { RadioGroup } from 'effect/ui/kit'

import { field, radio } from '../../styled-system/recipes/index.js'

export interface RadioItemOptions<V extends string> {
  readonly value: V
  readonly label: string
  readonly disabled?: boolean | undefined
}

export interface RadioFieldOptions<M, V extends string> {
  readonly key: string
  readonly label: string
  readonly value: V | null
  readonly options: ReadonlyArray<RadioItemOptions<V>>
  readonly onUpdate: (value: V) => M
  readonly description?: string | undefined
  readonly error?: string | undefined
  readonly disabled?: boolean | undefined
  readonly layout?: 'column' | 'row' | undefined
}

export const RadioField = <M, V extends string>(h: Html.H<M>, options: RadioFieldOptions<M, V>) => {
  const frame = field({ hiddenLabel: false })
  const parts = radio({ layout: options.layout ?? 'column' })
  const pick = (value: string) => options.options.find(option => option.value === value)?.value
  const labelId = options.key + '-label'
  return h.div.class(frame.root).children(
    h.span.class(frame.label).attr('id', labelId).children(options.label),
    options.description ? h.p.class(frame.description).children(options.description) : null,
    RadioGroup(h, {
      key: options.key,
      props: {
        value: options.value,
        items: options.options.map(option => ({ value: option.value, disabled: option.disabled === true })),
        disabled: options.disabled === true,
        invalid: Boolean(options.error),
      },
      onEmit: ({ value }) => {
        const picked = pick(value)
        return picked === undefined ? undefined : options.onUpdate(picked)
      },
      view: group => {
        return group.root(h.div.class(parts.root).attr('aria-labelledby', labelId)).children(
          options.options.map(option => {
            return h.label
              .key(option.value)
              .class(parts.item)
              .children(
                group
                  .radio({ element: h.button.class(parts.control), value: option.value })
                  .children(group.indicator({ element: h.span.class(parts.indicator), value: option.value }) ?? null),
                h.span.class(parts.label).children(option.label),
              )
          }),
        )
      },
    }),
    options.error ? h.p.class(frame.error).attr('role', 'alert').children(options.error) : null,
  )
}
