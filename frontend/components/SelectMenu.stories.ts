import type { Meta, StoryObj } from '@storybook/html-vite'

import { demo } from '../storybook/demo.ts'
import { SelectMenu } from './SelectMenu.ts'
import { vstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Champs/Liste déroulante' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

const workspaces = [
  { value: 'nord', label: 'Atelier Nord' },
  { value: 'sud', label: 'Atelier Sud' },
  { value: 'siege', label: 'Siège' },
  { value: 'archive', label: 'Archives', disabled: true },
]

export const Defaut: Story = {
  name: 'Par défaut',
  render: () => {
    return demo({
      state: null as string | null,
      view: (h, { set, state }) => {
        return h.div.class(vstack({ alignItems: 'stretch', gap: '6', maxWidth: 'xs' })).children(
          SelectMenu(h, {
            key: 'workspace',
            props: { label: 'Espace de travail', value: state, options: workspaces, placeholder: 'Choisir un espace' },
            onEmit: { Picked: ({ value }) => set(value) },
          }),
          SelectMenu(h, {
            key: 'error',
            props: { label: 'Responsable', value: null, options: workspaces, error: 'Champ obligatoire.' },
            onEmit: { Picked: ({ value }) => set(value) },
          }),
          SelectMenu(h, {
            key: 'disabled',
            props: { label: 'Désactivée', value: 'nord', options: workspaces, disabled: true },
            onEmit: { Picked: ({ value }) => set(value) },
          }),
        )
      },
    })
  },
}
