import type { Meta, StoryObj } from '@storybook/html-vite'
import { Copy01Icon, Delete02Icon, Edit02Icon } from '@hugeicons/core-free-icons'

import { Icon } from './Icon.ts'
import { Tooltip } from './Tooltip.ts'
import { demo } from '../storybook/demo.ts'
import { hstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Infobulle' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const BoutonsIcones: Story = {
  name: 'Boutons icônes',
  render: () => {
    return demo({
      state: null,
      view: (h, { act }) => {
        const tools = [
          ['edit', 'Modifier', Edit02Icon],
          ['copy', 'Dupliquer', Copy01Icon],
          ['delete', 'Supprimer', Delete02Icon],
        ] as const
        return h.div.class(hstack({ gap: '1', paddingTop: '10' })).children(
          tools.map(([key, text, icon]) => {
            return Tooltip(h, {
              key,
              props: { text, iconOnly: true },
              slots: { trigger: Icon(h, icon) },
              onEmit: { Pressed: () => act(key) },
            })
          }),
        )
      },
    })
  },
}

export const Texte: Story = {
  render: () => {
    return demo({
      state: null,
      view: (h, { act }) => {
        return h.div.class(hstack({ paddingTop: '10' })).children(
          Tooltip(h, {
            key: 'sync',
            props: {
              text: 'Dernière synchronisation il y a 2 minutes',
              label: 'Synchroniser',
              variant: 'secondary',
              side: 'bottom',
            },
            slots: { trigger: 'Synchroniser' },
            onEmit: { Pressed: () => act('synchroniser') },
          }),
        )
      },
    })
  },
}
