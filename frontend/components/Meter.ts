import type { Html } from 'effect/ui/html'
import { Meter as KitMeter } from 'effect/ui/kit'

import { progress } from '../../styled-system/recipes/index.js'

export interface MeterOptions {
  readonly key: string
  readonly label: string
  readonly value: number
  readonly min?: number | undefined
  readonly max?: number | undefined
  readonly valueText?: string | undefined
}

export const Meter = <M>(h: Html.H<M>, options: MeterOptions) => {
  const parts = progress()
  return KitMeter(h, {
    key: options.key,
    props: {
      value: options.value,
      min: options.min ?? 0,
      max: options.max ?? 100,
      ...(options.valueText === undefined ? {} : { valueText: options.valueText }),
    },
    view: meter => {
      return meter
        .root(h.div.class(parts.root))
        .children(
          meter.label(h.span.class(parts.label)).children(options.label),
          meter.value(h.span.class(parts.value)),
          meter.track(h.div.class(parts.track)).children(meter.indicator(h.div.class(parts.indicator))),
        )
    },
  })
}
