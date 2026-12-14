import type { Meta, StoryObj } from '@storybook/html-vite'

import { TextField } from './Fields.ts'
import { ActionButton } from './Button.ts'
import { demo } from '../storybook/demo.ts'
import { ActionMenu } from './ActionMenu.ts'
import { ConfirmDialog, EditorDialog } from './Dialog.ts'
import { hstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Dialogues et menus' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Editeur: Story = {
  name: 'Formulaire en dialogue',
  render: () => {
    return demo({
      state: { open: false, name: 'Atelier Nord' },
      view: (h, { act, set, state }) => {
        return h.div.children(
          ActionButton(h, { label: 'Renommer l’espace', onPress: set({ ...state, open: true }) }),
          EditorDialog(h, {
            key: 'rename',
            open: state.open,
            title: 'Renommer l’espace',
            description: 'Le nouveau nom s’affiche pour tous les membres.',
            submitLabel: 'Enregistrer',
            onClose: set({ ...state, open: false }),
            onSubmit: act('enregistrer', state.name),
            children: [
              TextField(h, { key: 'name', label: 'Nom', value: state.name, onUpdate: name => set({ ...state, name }) }),
            ],
          }),
        )
      },
    })
  },
}

export const Confirmation: Story = {
  render: () => {
    return demo({
      state: false,
      view: (h, { act, set, state }) => {
        return h.div.children(
          ActionButton(h, { label: 'Retirer le membre', variant: 'danger', onPress: set(true) }),
          ConfirmDialog(h, {
            key: 'confirm',
            open: state,
            danger: true,
            title: 'Retirer Louis Bernard ?',
            message: 'Il perdra l’accès à l’espace immédiatement.',
            submitLabel: 'Retirer',
            onClose: set(false),
            onSubmit: act('retirer'),
          }),
        )
      },
    })
  },
}

export const MenuActions: Story = {
  name: 'Menu d’actions',
  render: () => {
    return demo({
      state: null,
      view: (h, { act }) => {
        const actions = [
          { value: 'edit', label: 'Modifier' },
          { value: 'duplicate', label: 'Dupliquer' },
          { value: 'archive', label: 'Archiver', group: 'Zone sensible' },
          { value: 'delete', label: 'Supprimer', danger: true, group: 'Zone sensible' },
        ]
        return h.div.class(hstack({ gap: '2' })).children(
          ActionMenu(h, {
            key: 'icon',
            props: { label: 'Actions', actions },
            onEmit: { Picked: ({ value }) => act(value) },
          }),
          ActionMenu(h, {
            key: 'text',
            props: { label: 'Thème', text: 'Thème', variant: 'secondary', actions },
            onEmit: { Picked: ({ value }) => act(value) },
          }),
        )
      },
    })
  },
}
