import type { Meta, StoryObj } from '@storybook/html-vite'

import { Meter } from './Meter.ts'
import { Avatar } from './Avatar.ts'
import { Separator } from './Separator.ts'
import { demo } from '../storybook/demo.ts'
import { SliderField } from './SliderField.ts'
import { hstack, vstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Indicateurs' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Jauges: Story = {
  render: () => {
    return demo({
      state: null,
      view: h => {
        return h.div
          .class(vstack({ alignItems: 'stretch', gap: '4', maxWidth: 'sm' }))
          .children(
            Meter(h, { key: 'storage', label: 'Stockage', value: 62, valueText: '6,2 Go sur 10 Go' }),
            Meter(h, { key: 'seats', label: 'Places', value: 9, max: 10, valueText: '9 sur 10' }),
          )
      },
    })
  },
}

export const Curseur: Story = {
  render: () => {
    return demo({
      state: 40,
      view: (h, { set, state }) => {
        return h.div.class(vstack({ alignItems: 'stretch', gap: '6', maxWidth: 'sm' })).children(
          SliderField(h, {
            key: 'volume',
            label: 'Seuil d’alerte',
            value: state,
            step: 5,
            format: value => value + ' %',
            onUpdate: set,
          }),
          SliderField(h, { key: 'off', label: 'Désactivé', value: 70, disabled: true, onUpdate: set }),
        )
      },
    })
  },
}

export const Avatars: Story = {
  render: () => {
    return demo({
      state: null,
      view: h => {
        return h.div
          .class(hstack({ gap: '4' }))
          .children(
            Avatar(h, { key: 'a', name: 'Camille Martin', size: 'sm' }),
            Avatar(h, { key: 'b', name: 'Louis Bernard' }),
            Avatar(h, { key: 'c', name: 'Inès Petit', size: 'lg' }),
            Separator(h, 'vertical'),
            Avatar(h, { key: 'd', name: 'Image absente', src: '/introuvable.png' }),
          )
      },
    })
  },
}

export const Separateurs: Story = {
  name: 'Séparateurs',
  render: () => {
    return demo({
      state: null,
      view: h => {
        return h.div
          .class(vstack({ alignItems: 'stretch', gap: '3', maxWidth: 'sm' }))
          .children(
            h.p.children('Section du haut'),
            Separator(h),
            h.div
              .class(hstack({ gap: '3', height: '6' }))
              .children(h.span.children('Gauche'), Separator(h, 'vertical'), h.span.children('Droite')),
          )
      },
    })
  },
}
