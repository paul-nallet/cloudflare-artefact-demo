import { Slider } from 'effect/ui/kit'
import type { Html } from 'effect/ui/html'

import { slider } from '../../styled-system/recipes/index.js'

export interface SliderFieldOptions<M> {
  readonly key: string
  readonly label: string
  readonly value: number
  readonly min?: number | undefined
  readonly max?: number | undefined
  readonly step?: number | undefined
  readonly disabled?: boolean | undefined
  readonly format?: ((value: number) => string) | undefined
  readonly onUpdate: (value: number) => M
}

const single = (value: number | ReadonlyArray<number>) => (typeof value === 'number' ? value : (value[0] ?? 0))

export const SliderField = <M>(h: Html.H<M>, options: SliderFieldOptions<M>) => {
  const parts = slider()
  const format = options.format ?? String
  return Slider(h, {
    key: options.key,
    props: {
      value: options.value,
      min: options.min ?? 0,
      max: options.max ?? 100,
      step: options.step ?? 1,
      disabled: options.disabled === true,
    },
    onEmit: { Moved: ({ value }) => options.onUpdate(single(value)), Committed: () => undefined },
    view: s => {
      return s.root(h.div.class(parts.root)).children(
        h.div
          .class(parts.header)
          .children(
            h.span.class(parts.label).children(options.label),
            s.value(h.output.class(parts.value)).children(format(options.value)),
          ),
        s.control(h.div.class(parts.control)).children(
          s.track(h.div.class(parts.track)).children(s.indicator(h.div.class(parts.indicator))),
          s.thumb({
            element: h.div.class(parts.thumb),
            input: h.input.attrs({ 'aria-label': options.label, 'aria-valuetext': format(options.value) }),
          }),
        ),
      )
    },
  })
}
