import type { Html } from 'effect/ui/html'
import { Separator as KitSeparator } from 'effect/ui/kit'

import { separator } from '../../styled-system/recipes/index.js'

export const Separator = <M>(h: Html.H<M>, orientation: 'horizontal' | 'vertical' = 'horizontal') => {
  return KitSeparator(h, { element: h.div.class(separator({ orientation })), props: { orientation } })
}
