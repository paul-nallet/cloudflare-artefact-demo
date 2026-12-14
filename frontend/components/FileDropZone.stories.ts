import type { Meta, StoryObj } from '@storybook/html-vite'

import { Banner } from './Feedback.ts'
import { List, ListItem } from './List.ts'
import { demo } from '../storybook/demo.ts'
import { FileDropZone } from './FileDropZone.ts'
import { vstack } from '../../styled-system/patterns/index.js'

const meta = { title: 'Composants/Dépôt de fichiers' } satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Defaut: Story = {
  name: 'Par défaut',
  render: () => {
    return demo({
      state: { files: [] as ReadonlyArray<string>, error: '' },
      view: (h, { set, state }) => {
        return h.div.class(vstack({ alignItems: 'stretch', gap: '3', maxWidth: 'md' })).children(
          FileDropZone(h, {
            key: 'files',
            title: 'Déposez vos factures ici',
            hint: 'PDF ou image, plusieurs fichiers possibles.',
            accept: ['application/pdf', 'image/*'],
            multiple: true,
            onPick: files => set({ files: files.map(file => file.name), error: '' }),
            onReject: error => set({ ...state, error }),
          }),
          state.error ? Banner(h, 'error', state.error) : null,
          state.files.length > 0
            ? List(h, {
                label: 'Fichiers choisis',
                dividers: true,
                children: state.files.map(name => ListItem(h, { key: name, label: name })),
              })
            : null,
        )
      },
    })
  },
}
