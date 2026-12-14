import type { Meta, StoryObj } from '@storybook/html-vite'
import { Folder01Icon, Settings01Icon, UserGroupIcon } from '@hugeicons/core-free-icons'

import { Token } from './Token.ts'
import { Journal } from './Journal.ts'
import { List, ListItem } from './List.ts'
import { ActionButton } from './Button.ts'
import { demo } from '../storybook/demo.ts'
import { vstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Liste' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Defaut: Story = {
  name: 'Par défaut',
  render: () => {
    return demo({
      state: null,
      view: (h, { act }) => {
        return h.div.class(vstack({ alignItems: 'stretch', gap: '6', maxWidth: 'lg' })).children(
          List(h, {
            label: 'Raccourcis',
            children: [
              ListItem(h, {
                key: 'a',
                label: 'Équipe',
                description: '4 membres',
                icon: UserGroupIcon,
                href: '#equipe',
              }),
              ListItem(h, { key: 'b', label: 'Espaces de travail', icon: Folder01Icon, onPress: act('espaces') }),
              ListItem(h, { key: 'c', label: 'Réglages', icon: Settings01Icon, end: [Token(h, 'Nouveau', 'accent')] }),
            ],
          }),
          List(h, {
            label: 'Avec séparateurs',
            dividers: true,
            children: [
              ListItem(h, { key: 'a', label: 'Camille Martin', description: 'Administratrice', dividers: true }),
              ListItem(h, { key: 'b', label: 'Louis Bernard', description: 'Membre', dividers: true }),
            ],
          }),
        )
      },
    })
  },
}

export const JournalDesActions: Story = {
  name: 'Journal',
  render: () => {
    return demo({
      state: null,
      view: (h, { act }) => {
        return h.div.class(vstack({ alignItems: 'stretch', maxWidth: 'lg' })).children(
          Journal(h, {
            action: ActionButton(h, { label: 'Exporter', size: 'sm', onPress: act('exporter') }),
            entries: [
              {
                id: '1',
                body: 'Camille a invité Inès Petit.',
                actor: 'Camille Martin',
                created_at: '2026-12-11T09:14:00Z',
                tag: { label: 'Invitation', tone: 'blue' },
              },
              {
                id: '2',
                body: 'Hugo Leroy a été désactivé.',
                actor: 'Camille Martin',
                created_at: '2026-12-10T16:02:00Z',
                tag: { label: 'Accès', tone: 'red' },
              },
              {
                id: '3',
                body: 'Espace renommé en Atelier Nord.',
                actor: 'Louis Bernard',
                created_at: '2026-12-08T08:30:00Z',
              },
            ],
          }),
        )
      },
    })
  },
}
