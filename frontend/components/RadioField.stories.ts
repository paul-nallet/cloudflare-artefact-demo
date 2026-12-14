import type { Meta, StoryObj } from '@storybook/html-vite'

import { demo } from '../storybook/demo.ts'
import { RadioField } from './RadioField.ts'

const meta = { title: 'Composants/Champs/Choix unique' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const roles = [
  { value: 'admin', label: 'Administrateur' },
  { value: 'member', label: 'Membre' },
  { value: 'guest', label: 'Invité', disabled: true },
] as const

export const Colonne: Story = {
  render: () => {
    return demo({
      state: 'member' as string,
      view: (h, { set, state }) => {
        return RadioField(h, {
          key: 'role',
          label: 'Rôle',
          description: 'Les administrateurs gèrent l’équipe et les invitations.',
          value: state,
          options: roles,
          onUpdate: set,
        })
      },
    })
  },
}

export const Ligne: Story = {
  render: () => {
    return demo({
      state: 'week' as string,
      view: (h, { set, state }) => {
        return RadioField(h, {
          key: 'period',
          label: 'Période',
          layout: 'row',
          value: state,
          options: [
            { value: 'day', label: 'Jour' },
            { value: 'week', label: 'Semaine' },
            { value: 'month', label: 'Mois' },
          ],
          onUpdate: set,
        })
      },
    })
  },
}

export const Erreur: Story = {
  render: () => {
    return demo({
      state: null as string | null,
      view: (h, { set, state }) => {
        return RadioField(h, {
          key: 'plan',
          label: 'Formule',
          value: state,
          error: 'Choisissez une formule.',
          options: roles,
          onUpdate: set,
        })
      },
    })
  },
}
