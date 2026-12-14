import type { Meta, StoryObj } from '@storybook/html-vite'

import { Accordion } from './Accordion.ts'
import { demo } from '../storybook/demo.ts'

const meta = { title: 'Composants/Accordéon' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const sections = [
  {
    value: 'sync',
    title: 'Comment fonctionne la synchronisation ?',
    text: 'Le front sonde la version de l’espace et recharge les données affichées quand elle change.',
  },
  { value: 'invite', title: 'Qui peut inviter un membre ?', text: 'Seuls les administrateurs de l’espace de travail.' },
  {
    value: 'delete',
    title: 'Supprimer un espace',
    text: 'Indisponible tant que l’espace a des membres.',
    disabled: true,
  },
]

const story = (multiple: boolean): Story => {
  return {
    render: () => {
      return demo({
        state: ['sync'] as ReadonlyArray<string>,
        view: (h, { set, state }) => {
          return Accordion(h, {
            key: 'faq',
            value: state,
            multiple,
            onToggle: set,
            sections: sections.map(({ disabled, text, title, value }) => {
              return { value, title, disabled, children: [text] }
            }),
          })
        },
      })
    },
  }
}

export const Simple: Story = story(false)

export const Multiple: Story = story(true)
