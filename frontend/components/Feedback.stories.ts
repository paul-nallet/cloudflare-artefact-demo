import type { Meta, StoryObj } from '@storybook/html-vite'

import { Progress } from './Progress.ts'
import { demo } from '../storybook/demo.ts'
import { vstack } from '../../styled-system/patterns/index.js'
import { Banner, Empty, Feedback, Loading } from './Feedback.ts'

const meta = { title: 'Composants/Retours' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const column = vstack({ alignItems: 'stretch', gap: '4', maxWidth: 'lg' })

export const Bandeaux: Story = {
  render: () => {
    return demo({
      state: null,
      view: h => {
        return h.div
          .class(column)
          .children(
            Banner(h, 'info', 'La synchronisation est à jour.'),
            Banner(h, 'success', 'Invitation envoyée.'),
            Banner(h, 'warning', 'Deux invitations expirent demain.'),
            Banner(h, 'error', 'Impossible d’enregistrer la modification.'),
            Feedback(h, { success: 'Modifications enregistrées.' }),
          )
      },
    })
  },
}

export const EtatsDeChargement: Story = {
  name: 'Chargement et vide',
  render: () => {
    return demo({
      state: null,
      view: (h, { act }) => {
        return h.div
          .class(column)
          .children(
            Loading(h, { error: 'Le serveur ne répond pas.', retry: act('réessayer') }),
            Empty(h, { title: 'Aucun membre', description: 'Invitez une personne pour commencer.' }),
          )
      },
    })
  },
}

export const Progression: Story = {
  render: () => {
    return demo({
      state: null,
      view: h => {
        return h.div
          .class(column)
          .children(
            Progress(h, { key: 'a', label: 'Tâches faites', value: 3, max: 8 }),
            Progress(h, { key: 'b', label: 'Inventaire', value: 8, max: 8 }),
          )
      },
    })
  },
}
