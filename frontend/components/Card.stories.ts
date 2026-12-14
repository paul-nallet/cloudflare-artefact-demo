import type { Meta, StoryObj } from '@storybook/html-vite'

import { Card } from './Card.ts'
import { Text } from './Text.ts'
import { ActionButton } from './Button.ts'
import { demo } from '../storybook/demo.ts'
import { Collapsible } from './Collapsible.ts'
import { grid } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Carte' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Cartes: Story = {
  render: () => {
    return demo({
      state: null,
      view: (h, { act }) => {
        return h.div.class(grid({ columns: 2, gap: '4', alignItems: 'start' })).children(
          Card(h, {
            title: 'Abonnement',
            description: 'Formule Équipe, renouvelée le 1er janvier.',
            actions: [ActionButton(h, { label: 'Gérer', size: 'sm', onPress: act('gérer') })],
            children: [Text(h).children('9 places sur 10 utilisées.')],
          }),
          Card(h, {
            muted: true,
            label: 'Astuce',
            children: [Text(h, { tone: 'muted' }).children('Carte atténuée, sans en-tête.')],
          }),
        )
      },
    })
  },
}

export const Repliable: Story = {
  render: () => {
    return demo({
      state: false,
      view: (h, { set, state }) => {
        return Collapsible(h, {
          key: 'details',
          open: state,
          onToggle: set,
          trigger: ['Afficher les détails techniques'],
          children: [
            Text(h, { tone: 'muted' }).children('Version de l’espace : 128. Dernière synchronisation à 10 h 02.'),
          ],
        })
      },
    })
  },
}
