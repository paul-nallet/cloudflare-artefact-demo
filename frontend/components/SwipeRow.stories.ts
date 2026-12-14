import type { Meta, StoryObj } from '@storybook/html-vite'

import { Text } from './Text.ts'
import { SwipeRow } from './SwipeRow.ts'
import { ActionButton } from './Button.ts'
import { demo } from '../storybook/demo.ts'
import { vstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Ligne à balayer' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const all = [
  { id: '1', label: 'Facture EDF', description: 'Reçue hier' },
  { id: '2', label: 'Relevé de compteur', description: 'Bâtiment A' },
  { id: '3', label: 'Devis serrurier', description: 'En attente' },
]

export const Defaut: Story = {
  name: 'Par défaut',
  render: () => {
    return demo({
      state: all.map(item => item.id) as ReadonlyArray<string>,
      view: (h, { set, state }) => {
        return h.div.class(vstack({ alignItems: 'stretch', gap: '3', maxWidth: 'sm' })).children(
          Text(h, { tone: 'muted', size: 'xs' }).children('Balayez une ligne vers la gauche pour l’archiver.'),
          h.div.children(
            all
              .filter(item => state.includes(item.id))
              .map(item => {
                return SwipeRow(h, {
                  key: item.id,
                  props: { label: item.label, description: item.description, actionLabel: 'Archiver' },
                  onEmit: { Dismissed: () => set(state.filter(id => id !== item.id)) },
                })
              }),
          ),
          ActionButton(h, { label: 'Tout remettre', size: 'sm', onPress: set(all.map(item => item.id)) }),
        )
      },
    })
  },
}
