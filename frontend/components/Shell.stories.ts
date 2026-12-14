import { Schema } from 'effect'
import type { Meta, StoryObj } from '@storybook/html-vite'
import {
  Add01Icon,
  Calendar03Icon,
  Home01Icon,
  Layers01Icon,
  Search01Icon,
  Tick02Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'

import { Card } from './Card.ts'
import { Page } from './Page.ts'
import { Text } from './Text.ts'
import { Shell } from './Shell.ts'
import { ActionButton } from './Button.ts'
import { demo } from '../storybook/demo.ts'

const meta = { title: 'Mise en page/Shell', parameters: { layout: 'fullscreen' } } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const ShellState = Schema.Struct({ collapsed: Schema.Boolean, drawer: Schema.Boolean, tab: Schema.String })
type ShellState = typeof ShellState.Type

const tabs = [
  { value: 'me', label: 'Pour moi' },
  { value: 'team', label: 'Mon équipe' },
]

const cards = Array.from({ length: 18 }, (_, index) => 'Dossier ' + String(index + 1))

const story = (initial: ShellState, narrow: boolean, withTabs: boolean) => {
  return demo({
    state: initial,
    view: (h, { act, set, state }) => {
      const body = cards.map(name => {
        return Card(h, {
          title: name,
          children: [Text(h, { tone: 'muted' }).children('Faire défiler : le second en-tête recouvre le premier.')],
        })
      })
      return Shell(h, {
        brand: { title: 'Socle', subtitle: 'Atelier Nord', href: '#' },
        groups: [
          {
            id: 'main',
            title: 'Principal',
            hidden: true,
            links: [
              { id: 'home', label: 'Accueil', href: '#home', icon: Home01Icon, current: true },
              { id: 'tasks', label: 'Tâches', href: '#tasks', icon: Tick02Icon, current: false },
            ],
          },
          {
            id: 'admin',
            title: 'Administration',
            links: [
              { id: 'spaces', label: 'Espaces de travail', href: '#spaces', icon: Layers01Icon, current: false },
              { id: 'team', label: 'Équipe', href: '#team', icon: UserGroupIcon, current: false },
            ],
          },
        ],
        crumbs: [{ label: 'Accueil', href: '#home' }, { label: 'Atelier Nord' }],
        narrow,
        collapsed: state.collapsed,
        drawerOpen: state.drawer,
        onCollapse: set({ ...state, collapsed: !state.collapsed }),
        onDrawer: open => set({ ...state, drawer: open }),
        account: {
          name: 'Camille Martin',
          detail: 'Administratrice',
          actions: [
            { value: 'spaces', label: 'Changer d’espace de travail' },
            { value: 'logout', label: 'Se déconnecter' },
          ],
          onPick: value => act('compte', value),
        },
        tools: [
          ActionButton(h, {
            label: 'Rechercher',
            icon: Search01Icon,
            iconOnly: true,
            variant: 'ghost',
            onPress: act('rechercher'),
          }),
          ActionButton(h, {
            label: 'Agenda',
            icon: Calendar03Icon,
            iconOnly: true,
            variant: 'ghost',
            onPress: act('agenda'),
          }),
        ],
        children: [
          withTabs
            ? Page(h, {
                title: 'Bonjour Camille',
                description: '6 propositions pour aujourd’hui, dans Charly et Billy.',
                tabs: {
                  label: 'Vues de l’accueil',
                  value: state.tab,
                  items: tabs,
                  onSelect: tab => set({ ...state, tab }),
                },
                children: body,
              })
            : Page(h, {
                title: 'Équipe',
                description: 'Membres, rôles et invitations de l’espace Atelier Nord.',
                actions: [
                  ActionButton(h, { label: 'Inviter', icon: Add01Icon, variant: 'primary', onPress: act('inviter') }),
                ],
                children: body,
              }),
        ],
      })
    },
  })
}

export const AvecOnglets: Story = {
  name: 'Avec onglets',
  render: () => story({ collapsed: true, drawer: false, tab: 'me' }, false, true),
}

export const AvecTitre: Story = {
  name: 'Avec titre et actions',
  render: () => story({ collapsed: false, drawer: false, tab: 'me' }, false, false),
}

export const Mobile: Story = {
  render: () => story({ collapsed: false, drawer: false, tab: 'me' }, true, true),
}
