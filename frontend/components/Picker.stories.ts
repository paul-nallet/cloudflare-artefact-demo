import type { Meta, StoryObj } from '@storybook/html-vite'

import { demo } from '../storybook/demo.ts'
import { MultiPicker, Picker } from './Picker.ts'
import { vstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Champs/Recherche dans une liste' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const places = [
  { value: 'a1', label: 'Appartement 1', group: 'Bâtiment A' },
  { value: 'a2', label: 'Appartement 2', group: 'Bâtiment A' },
  { value: 'b1', label: 'Appartement 12', group: 'Bâtiment B' },
  { value: 'b2', label: 'Local vélos', group: 'Bâtiment B' },
  { value: 'p', label: 'Parking', group: 'Extérieur' },
]

export const ChoixUnique: Story = {
  name: 'Choix unique',
  render: () => {
    return demo({
      state: [] as ReadonlyArray<string>,
      view: (h, { set, state }) => {
        return h.div.class(vstack({ alignItems: 'stretch', maxWidth: 'sm' })).children(
          Picker(h, {
            key: 'place',
            props: { label: 'Lieu', items: places, value: state, multiple: false, placeholder: 'Rechercher un lieu' },
            onEmit: { Picked: ({ value }) => set([value]), Toggled: () => undefined, Searched: () => undefined },
          }),
        )
      },
    })
  },
}

export const ChoixMultiple: Story = {
  name: 'Choix multiple',
  render: () => {
    return demo({
      state: ['a1', 'p'] as ReadonlyArray<string>,
      view: (h, { set, state }) => {
        return h.div.class(vstack({ alignItems: 'stretch', maxWidth: 'sm' })).children(
          MultiPicker(h, {
            key: 'places',
            label: 'Lieux',
            description: 'Les lieux concernés par l’intervention.',
            options: places,
            value: state,
            onToggle: (value, checked) => set(checked ? [...state, value] : state.filter(item => item !== value)),
          }),
        )
      },
    })
  },
}
