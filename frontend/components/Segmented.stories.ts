import type { Meta, StoryObj } from '@storybook/html-vite'

import { demo } from '../storybook/demo.ts'
import { MultiSegmented, Segmented } from './Segmented.ts'
import { vstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Groupe segmenté' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const days = [
  { value: '1', label: 'L', title: 'Lundi' },
  { value: '2', label: 'M', title: 'Mardi' },
  { value: '3', label: 'M', title: 'Mercredi' },
  { value: '4', label: 'J', title: 'Jeudi' },
  { value: '5', label: 'V', title: 'Vendredi' },
  { value: '6', label: 'S', title: 'Samedi' },
  { value: '7', label: 'D', title: 'Dimanche' },
] as const

export const Defaut: Story = {
  name: 'Par défaut',
  render: () => {
    return demo({
      state: { view: 'list' as string, days: ['1', '3'] as ReadonlyArray<string> },
      view: (h, { set, state }) => {
        return h.div.class(vstack({ alignItems: 'start', gap: '4' })).children(
          Segmented(h, {
            key: 'view',
            label: 'Affichage',
            value: state.view,
            options: [
              { value: 'list', label: 'Liste' },
              { value: 'board', label: 'Tableau' },
              { value: 'calendar', label: 'Calendrier' },
            ],
            onUpdate: view => set({ ...state, view }),
          }),
          MultiSegmented(h, {
            key: 'days',
            label: 'Jours de répétition',
            value: state.days,
            options: days,
            onUpdate: value => set({ ...state, days: value }),
          }),
        )
      },
    })
  },
}
