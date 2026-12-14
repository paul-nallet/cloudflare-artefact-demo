import { Schema } from 'effect'
import type { Meta, StoryObj } from '@storybook/html-vite'
import { Tick02Icon, Add01Icon } from '@hugeicons/core-free-icons'

import { demo } from './demo.ts'
import { Card } from '../components/Card.ts'
import { Banner } from '../components/Feedback.ts'
import { Progress } from '../components/Progress.ts'
import { Badge, Token } from '../components/Token.ts'
import { ActionButton } from '../components/Button.ts'
import { List, ListItem } from '../components/List.ts'
import { Segmented } from '../components/Segmented.ts'
import { css } from '../../styled-system/css/index.js'
import { grid, hstack, vstack } from '../../styled-system/patterns/index.js'
import { CheckboxField, SelectField, SwitchField, TextField } from '../components/Fields.ts'

const meta = { title: 'Fondations' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const swatch = css({
  height: '12',
  borderRadius: 'control',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: 'border',
})
const caption = css({ fontSize: 'xs', color: 'fg.muted', fontFamily: 'mono' })

const colors = [
  ['bg.body', css({ bg: 'bg.body' })],
  ['bg.surface', css({ bg: 'bg.surface' })],
  ['bg.card', css({ bg: 'bg.card' })],
  ['bg.popover', css({ bg: 'bg.popover' })],
  ['bg.muted', css({ bg: 'bg.muted' })],
  ['fg', css({ bg: 'fg' })],
  ['fg.muted', css({ bg: 'fg.muted' })],
  ['fg.disabled', css({ bg: 'fg.disabled' })],
  ['border', css({ bg: 'border' })],
  ['border.strong', css({ bg: 'border.strong' })],
  ['accent', css({ bg: 'accent' })],
  ['accent.muted', css({ bg: 'accent.muted' })],
  ['danger', css({ bg: 'danger' })],
  ['success', css({ bg: 'success' })],
  ['warning', css({ bg: 'warning' })],
  ['info', css({ bg: 'info' })],
  ['purple', css({ bg: 'purple' })],
] as const

export const Couleurs: Story = {
  render: () => {
    return demo({
      state: null,
      view: h => {
        return h.div.class(grid({ columns: 4, gap: '4' })).children(
          colors.map(([name, look]) => {
            return h.div
              .key(name)
              .class(vstack({ alignItems: 'stretch', gap: '1' }))
              .children(h.div.class(`${swatch} ${look}`), h.span.class(caption).children(name))
          }),
        )
      },
    })
  },
}

const radii = [
  ['inner · 2px', css({ borderRadius: 'inner' })],
  ['control · 4px', css({ borderRadius: 'control' })],
  ['card · 6px', css({ borderRadius: 'card' })],
  ['dialog · 8px', css({ borderRadius: 'dialog' })],
  ['full', css({ borderRadius: 'full' })],
] as const

export const Arrondis: Story = {
  render: () => {
    return demo({
      state: null,
      view: h => {
        return h.div.class(hstack({ gap: '6', alignItems: 'end' })).children(
          radii.map(([name, look]) => {
            return h.div
              .key(name)
              .class(vstack({ gap: '2' }))
              .children(
                h.div.class(
                  `${css({ width: '20', height: '20', bg: 'accent.muted', borderWidth: '2px', borderStyle: 'solid', borderColor: 'accent' })} ${look}`,
                ),
                h.span.class(caption).children(name),
              )
          }),
        )
      },
    })
  },
}

const OverviewState = Schema.Struct({
  name: Schema.String,
  role: Schema.String,
  notify: Schema.Boolean,
  archived: Schema.Boolean,
  view: Schema.Literals(['list', 'board']),
})
type OverviewState = typeof OverviewState.Type

const initial: OverviewState = { name: 'Atelier Nord', role: 'admin', notify: true, archived: false, view: 'list' }

export const Apercu: Story = {
  name: 'Aperçu',
  render: () => {
    return demo({
      state: initial,
      view: (h, { act, set, state }) => {
        return h.div.class(grid({ columns: 2, gap: '6', alignItems: 'start' })).children(
          Card(h, {
            title: 'Espace de travail',
            description: 'Réglages généraux de l’espace.',
            actions: [
              ActionButton(h, { label: 'Inviter', icon: Add01Icon, variant: 'primary', onPress: act('inviter') }),
            ],
            children: [
              h.div.class(vstack({ alignItems: 'stretch', gap: '4' })).children(
                TextField(h, {
                  key: 'name',
                  label: 'Nom',
                  value: state.name,
                  onUpdate: name => set({ ...state, name }),
                }),
                TextField(h, {
                  key: 'slug',
                  label: 'Adresse',
                  value: '',
                  error: 'Adresse déjà utilisée.',
                  onUpdate: () => act('slug'),
                }),
                SelectField(h, {
                  key: 'role',
                  label: 'Rôle par défaut',
                  value: state.role,
                  options: [
                    { value: 'admin', label: 'Administrateur' },
                    { value: 'member', label: 'Membre' },
                  ],
                  onUpdate: role => set({ ...state, role }),
                }),
                CheckboxField(h, {
                  key: 'archived',
                  label: 'Archiver l’espace',
                  checked: state.archived,
                  onToggle: archived => set({ ...state, archived }),
                }),
                SwitchField(h, {
                  label: 'Notifications',
                  checked: state.notify,
                  onToggle: notify => set({ ...state, notify }),
                }),
                h.div
                  .class(hstack({ gap: '2', justifyContent: 'end' }))
                  .children(
                    ActionButton(h, { label: 'Annuler', variant: 'ghost', onPress: act('annuler') }),
                    ActionButton(h, { label: 'Supprimer', variant: 'danger', onPress: act('supprimer') }),
                    ActionButton(h, { label: 'Enregistrer', variant: 'primary', onPress: act('enregistrer') }),
                  ),
              ),
            ],
          }),
          h.div.class(vstack({ alignItems: 'stretch', gap: '4' })).children(
            Segmented(h, {
              key: 'view',
              label: 'Affichage',
              value: state.view,
              options: [
                { value: 'list', label: 'Liste' },
                { value: 'board', label: 'Tableau' },
              ],
              onUpdate: view => set({ ...state, view }),
            }),
            h.div
              .class(hstack({ gap: '2', flexWrap: 'wrap' }))
              .children(
                Token(h, 'Neutre'),
                Token(h, 'Accent', 'accent'),
                Token(h, 'Validé', 'green', Tick02Icon),
                Token(h, 'En retard', 'red'),
                Token(h, 'À revoir', 'orange'),
                Token(h, 'Info', 'blue'),
                Token(h, 'Projet', 'purple'),
                Badge(h, 3, 'accent'),
                Badge(h, 12, 'error'),
              ),
            Banner(h, 'info', 'La synchronisation est à jour.'),
            Banner(h, 'warning', 'Deux invitations expirent demain.'),
            Banner(h, 'error', 'Impossible d’enregistrer la modification.'),
            Banner(h, 'success', 'Invitation envoyée.'),
            Progress(h, { key: 'quota', label: 'Membres', value: 7, max: 10 }),
            Card(h, {
              title: 'Équipe',
              children: [
                List(h, {
                  label: 'Membres',
                  dividers: true,
                  children: [
                    ListItem(h, {
                      key: 'a',
                      label: 'Camille Martin',
                      description: 'Administratrice',
                      end: [Token(h, 'Admin', 'accent')],
                    }),
                    ListItem(h, {
                      key: 'b',
                      label: 'Louis Bernard',
                      description: 'Membre',
                      onPress: act('ouvrir', 'b'),
                    }),
                    ListItem(h, {
                      key: 'c',
                      label: 'Inès Petit',
                      description: 'Invitation en attente',
                      end: [Token(h, 'Invitée', 'orange')],
                    }),
                  ],
                }),
              ],
            }),
          ),
        )
      },
    })
  },
}
