import type { View } from 'effect/ui'
import type { Html } from 'effect/ui/html'
import { ArrowDown01Icon } from '@hugeicons/core-free-icons'
import { AccordionItem, Accordion as KitAccordion } from 'effect/ui/kit'

import { Icon } from './Icon.ts'
import { accordion } from '../../styled-system/recipes/index.js'

export interface AccordionSectionOptions<M, C extends View.Children<M>> {
  readonly value: string
  readonly title: string
  readonly disabled?: boolean | undefined
  readonly children: C
}

export interface AccordionOptions<M, C extends View.Children<M>> {
  readonly key: string
  readonly value: ReadonlyArray<string>
  readonly multiple?: boolean | undefined
  readonly sections: ReadonlyArray<AccordionSectionOptions<M, C>>
  readonly onToggle: (value: ReadonlyArray<string>) => M
}

export const Accordion = <M, C extends View.Children<M>>(h: Html.H<M>, options: AccordionOptions<M, C>) => {
  const parts = accordion()
  return KitAccordion(h, {
    key: options.key,
    props: { value: options.value, multiple: options.multiple === true },
    onEmit: { Toggled: ({ value }) => options.onToggle(value) },
    view: a => {
      return a.root(h.div.class(parts.root)).children(
        options.sections.map(section => {
          return AccordionItem(h, {
            key: section.value,
            props: { value: section.value, disabled: section.disabled === true },
            onEmit: { Toggled: () => undefined, Settled: () => undefined },
            view: item => {
              return item
                .root(h.div.class(parts.item))
                .children(
                  item
                    .header(h.h3.class(parts.header))
                    .children(
                      item
                        .trigger(h.button.class(parts.trigger))
                        .children(section.title, h.span.class(parts.chevron).children(Icon(h, ArrowDown01Icon))),
                    ),
                  item.panel(h.div.class(parts.panel))?.children(section.children) ?? null,
                )
            },
          })
        }),
      )
    },
  })
}
