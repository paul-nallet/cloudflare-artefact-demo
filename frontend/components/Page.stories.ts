import { Add01Icon } from '@hugeicons/core-free-icons'
import type { Meta, StoryObj } from '@storybook/html-vite'

import { Page } from './Page.ts'
import { Text } from './Text.ts'
import { NavLinks } from './NavLinks.ts'
import { ActionButton } from './Button.ts'
import { demo } from '../storybook/demo.ts'

const meta = { title: 'Composants/Page', parameters: { layout: 'fullscreen' } } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const AvecActions: Story = {
  name: 'Avec actions',
  render: () => {
    return demo({
      state: null,
      view: (h, { act }) => {
        return Page(h, {
          title: 'Équipe',
          description: 'Membres et invitations de l’espace Atelier Nord.',
          actions: [
            ActionButton(h, { label: 'Inviter', icon: Add01Icon, variant: 'primary', onPress: act('inviter') }),
          ],
          children: [Text(h).children('Contenu de la page.')],
        })
      },
    })
  },
}

export const AvecOnglets: Story = {
  name: 'Avec onglets',
  render: () => {
    return demo({
      state: 'members' as string,
      view: (h, { set, state }) => {
        return Page(h, {
          title: 'Équipe',
          tabs: {
            label: 'Sections de l’équipe',
            value: state,
            items: [
              { value: 'members', label: 'Membres' },
              { value: 'invites', label: 'Invitations' },
              { value: 'log', label: 'Journal' },
            ],
            onSelect: set,
          },
          children: [Text(h).children('Onglet : ' + state)],
        })
      },
    })
  },
}

export const AvecNavigation: Story = {
  name: 'Avec liens de navigation',
  render: () => {
    return demo({
      state: null,
      view: h => {
        return Page(h, {
          title: 'Stocks',
          nav: [
            NavLinks(h, {
              label: 'Vues du stock',
              placement: 'header',
              current: 'all',
              links: [
                { id: 'all', label: 'Tous', href: '#all' },
                { id: 'low', label: 'Stock bas', href: '#low' },
                { id: 'cart', label: 'Chariot', href: '#cart' },
              ],
            }),
          ],
          children: [Text(h).children('Liens adressables, l’URL porte la vue.')],
        })
      },
    })
  },
}
